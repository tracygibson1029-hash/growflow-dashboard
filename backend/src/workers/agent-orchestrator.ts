/**
 * Agent Orchestrator Service
 *
 * Background worker that coordinates the Researcher, Content Strategist,
 * and Operations Manager agents via bash scripts for each SaaS campaign.
 *
 * Polls saas_campaigns every 60s, processes unprocessed campaigns,
 * and calls the corresponding agent scripts.
 *
 * Run: npx tsx backend/src/workers/agent-orchestrator.ts
 */

import 'dotenv/config';
import { createClient } from '@libsql/client';
import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

// ─── Config ──────────────────────────────────────────────────
const POLL_INTERVAL_MS = 60_000;
const SCRIPTS_DIR = path.resolve('/home/team/shared/ops/scripts');

// ─── State ───────────────────────────────────────────────────
let orchestratorStatus: 'running' | 'idle' | 'error' = 'running';
let lastPollTime: string | null = null;
let lastCycleSummary: string = 'Not started';
let campaignsProcessed = 0;
let totalErrors = 0;

// ─── Turso DB Client ─────────────────────────────────────────
const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url) { console.error('[Orchestrator] TURSO_DATABASE_URL not set.'); process.exit(1); }
const db = createClient({ url, authToken: authToken || '' });

// ─── Logger ──────────────────────────────────────────────────
function log(level: string, msg: string, data?: any) {
  const t = new Date().toISOString();
  const prefix = `[Orchestrator] [${t}] [${level}]`;
  console.log(data ? `${prefix} ${msg} ${JSON.stringify(data)}` : `${prefix} ${msg}`);
}

// ─── Export status getter (for API endpoint) ─────────────────
export function getOrchestratorStatus() {
  return {
    status: orchestratorStatus,
    lastPollTime,
    lastCycleSummary,
    campaignsProcessed,
    totalErrors,
    uptime: process.uptime(),
  };
}

// ─── Shell helper ────────────────────────────────────────────
function runScript(scriptName: string, ...args: string[]): string {
  const scriptPath = path.join(SCRIPTS_DIR, scriptName);
  const cmd = `bash "${scriptPath}" ${args.map(a => `"${a}"`).join(' ')}`;
  log('INFO', `Running: ${scriptName} ${args.join(' ')}`);
  try {
    const output = execSync(cmd, { encoding: 'utf-8', timeout: 120_000 });
    log('DEBUG', `${scriptName} output: ${output.trim().split('\n').pop()}`);
    return output;
  } catch (err: any) {
    log('ERROR', `${scriptName} failed: ${err.message}`);
    totalErrors++;
    throw err;
  }
}

// ─── Campaign Queries ────────────────────────────────────────
interface SaasCampaign {
  id: string; user_id: string; name: string;
  target_industry: string | null;
  outreach_volume_target: number; status: string;
}

async function getActiveCampaigns(): Promise<SaasCampaign[]> {
  const r = await db.execute("SELECT * FROM saas_campaigns WHERE status = 'active'");
  return r.rows as unknown as SaasCampaign[];
}

async function getProspectCount(campaignId: string): Promise<number> {
  const r = await db.execute({
    sql: 'SELECT COUNT(*) as c FROM saas_prospects WHERE campaign_id = ?',
    args: [campaignId],
  });
  return (r.rows[0] as any)?.c || 0;
}

async function setCampaignProcessed(campaignId: string): Promise<void> {
  await db.execute({
    sql: "UPDATE saas_campaigns SET status = 'completed' WHERE id = ? AND status = 'active'",
    args: [campaignId],
  });
}

// ─── Orchestration ───────────────────────────────────────────
async function processCampaign(campaign: SaasCampaign): Promise<string[]> {
  const steps: string[] = [];
  log('INFO', `Processing campaign: "${campaign.name}" (${campaign.id}, industry: ${campaign.target_industry})`);

  // ── Phase 1: Researcher ──
  log('INFO', `Phase 1: Researching prospects for "${campaign.name}"`);
  try {
    runScript('researcher-agent.sh', campaign.id);
    steps.push('researcher:done');
  } catch {
    steps.push('researcher:failed');
    return steps;
  }

  const count = await getProspectCount(campaign.id);
  log('INFO', `Researcher found ${count} prospects for "${campaign.name}"`);
  if (count === 0) {
    steps.push('researcher:no-prospects');
    return steps;
  }

  // ── Phase 2: Content Strategist ──
  log('INFO', `Phase 2: Writing messages for "${campaign.name}"`);
  try {
    runScript('strategist-agent.sh', campaign.id);
    steps.push('content:done');
  } catch {
    steps.push('content:failed');
    return steps;
  }

  // ── Phase 3: Operations Manager ──
  log('INFO', `Phase 3: Scheduling outreach for "${campaign.name}"`);
  try {
    runScript('ops-agent.sh', campaign.id);
    steps.push('ops:done');
  } catch {
    steps.push('ops:failed');
    return steps;
  }

  // Mark campaign as completed
  await setCampaignProcessed(campaign.id);
  campaignsProcessed++;
  log('INFO', `Campaign "${campaign.name}" fully processed ✓`);
  return steps;
}

async function orchestratorLoop(): Promise<void> {
  log('INFO', '========================================');
  log('INFO', 'Agent Orchestrator v1 started');
  log('INFO', `Scripts dir: ${SCRIPTS_DIR}`);
  log('INFO', `Poll interval: ${POLL_INTERVAL_MS / 1000}s`);
  log('INFO', '========================================');

  const poll = async () => {
    try {
      orchestratorStatus = 'running';
      lastPollTime = new Date().toISOString();

      const campaigns = await getActiveCampaigns();
      log('INFO', `Found ${campaigns.length} active campaign(s)`);

      if (campaigns.length === 0) {
        lastCycleSummary = 'No active campaigns to process';
        orchestratorStatus = 'idle';
      } else {
        const results: string[] = [];
        for (const c of campaigns) {
          try {
            const steps = await processCampaign(c);
            results.push(`${c.name}: ${steps.join(' → ')}`);
          } catch (err: any) {
            log('ERROR', `Failed processing "${c.name}": ${err.message}`);
            results.push(`${c.name}: error - ${err.message}`);
            totalErrors++;
          }
        }
        lastCycleSummary = results.join(' | ');
        orchestratorStatus = results.some(r => r.includes('error') || r.includes('failed')) ? 'error' : 'running';
      }
    } catch (err: any) {
      log('ERROR', `Poll cycle failed: ${err.message}`);
      lastCycleSummary = `Error: ${err.message}`;
      orchestratorStatus = 'error';
      totalErrors++;
    } finally {
      setTimeout(poll, POLL_INTERVAL_MS);
    }
  };

  await poll();
}

// ─── Start ───────────────────────────────────────────────────
orchestratorLoop().catch(err => {
  log('ERROR', `Fatal: ${err.message}`);
  orchestratorStatus = 'error';
  process.exit(1);
});

process.on('SIGINT', () => { log('INFO', 'Shutdown'); process.exit(0); });
process.on('SIGTERM', () => { log('INFO', 'Shutdown'); process.exit(0); });