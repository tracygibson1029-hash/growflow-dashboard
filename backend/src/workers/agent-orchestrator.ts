/**
 * Agent Orchestrator Service
 *
 * Background worker that coordinates the Researcher, Content Strategist,
 * and Operations Manager agents for each SaaS campaign.
 *
 * Polls saas_campaigns every 60 seconds, finds unprocessed campaigns,
 * and delegates work to the appropriate AI agents via the tasks table.
 *
 * Run: npx tsx backend/src/workers/agent-orchestrator.ts
 */

import 'dotenv/config';
import { createClient } from '@libsql/client';
import { v4 as uuidv4 } from 'uuid';
import { execSync } from 'child_process';

// ─── Config ──────────────────────────────────────────────────
const POLL_INTERVAL_MS = 60_000; // 60 seconds
const PROSPECTS_PER_BATCH = 25;  // Target prospects per campaign
const DAILY_OUTREACH_LIMIT = 5;  // Prospects to queue per day

// ─── Turso DB Client ─────────────────────────────────────────
const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  console.error('[Orchestrator] TURSO_DATABASE_URL not set. Exiting.');
  process.exit(1);
}

const db = createClient({ url, authToken: authToken || '' });

// ─── Logger ──────────────────────────────────────────────────
function log(level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG', message: string, data?: any) {
  const timestamp = new Date().toISOString();
  const prefix = `[Orchestrator] [${timestamp}] [${level}]`;
  if (data) {
    console.log(`${prefix} ${message}`, typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  } else {
    console.log(`${prefix} ${message}`);
  }
}

// ─── Task Helpers ────────────────────────────────────────────
/**
 * Insert a task into the shared tasks table so the target agent can pick it up.
 */
async function createAgentTask(
  assignedTo: string,
  title: string,
  description: string
): Promise<string> {
  const id = uuidv4();
  await db.execute({
    sql: `INSERT INTO tasks (id, title, description, assigned_to, status)
          VALUES (?, ?, ?, ?, 'in-progress')`,
    args: [id, title, description, assignedTo],
  });
  log('INFO', `Created task for ${assignedTo}: "${title}" (${id})`);
  return id;
}

/**
 * Execute a team-db CLI command for operations that need the CLI (e.g., sync).
 */
function execTeamDb(sql: string): string {
  try {
    const result = execSync(`team-db "${sql.replace(/"/g, '\\"')}"`, {
      encoding: 'utf-8',
      timeout: 30_000,
    });
    return result.trim();
  } catch (err: any) {
    log('ERROR', `team-db command failed: ${err.message}`);
    throw err;
  }
}

// ─── Campaign Processing ─────────────────────────────────────
interface SaasCampaign {
  id: string;
  user_id: string;
  name: string;
  target_industry: string | null;
  outreach_volume_target: number;
  status: string;
}

async function getActiveCampaigns(): Promise<SaasCampaign[]> {
  const result = await db.execute({
    sql: "SELECT * FROM saas_campaigns WHERE status = 'active'",
    args: [],
  });
  return result.rows as unknown as SaasCampaign[];
}

async function getProspectCount(campaignId: string): Promise<number> {
  const result = await db.execute({
    sql: 'SELECT COUNT(*) as count FROM saas_prospects WHERE campaign_id = ?',
    args: [campaignId],
  });
  return (result.rows[0] as any)?.count || 0;
}

async function getProcessedTasks(campaignId: string, agentType: string): Promise<number> {
  const result = await db.execute({
    sql: `SELECT COUNT(*) as count FROM tasks
          WHERE title LIKE ? AND status = 'done'`,
    args: [`%${agentType}%${campaignId}%`],
  });
  return (result.rows[0] as any)?.count || 0;
}

// ─── Agent Orchestration Steps ───────────────────────────────

/**
 * Step 1: Trigger Researcher to find prospects for a campaign.
 * Creates a task with ICP details for the Researcher agent.
 */
async function triggerResearcher(campaign: SaasCampaign): Promise<void> {
  const description = `Research prospects for campaign "${campaign.name}" (${campaign.id})
- Industry/Target: ${campaign.target_industry || 'Not specified'}
- Target volume: ${campaign.outreach_volume_target} prospects
- Find ${PROSPECTS_PER_BATCH} decision-makers matching this ICP
- For each prospect, provide: company name, contact name, title, LinkedIn URL
- Insert results into saas_prospects table (with campaign_id: ${campaign.id}, user_id: ${campaign.user_id})
- Use team-db to insert: INSERT INTO saas_prospects (id, user_id, campaign_id, company_name, contact_name, contact_title, linkedin_url, status) VALUES (...)`;

  await createAgentTask(
    'agent-researcher',
    `Research Prospects for ${campaign.name} [${campaign.id}]`,
    description
  );
}

/**
 * Step 2: Trigger Content Strategist to write personalized messages.
 * Creates a task for each pending prospect in the campaign.
 */
async function triggerContentStrategist(campaign: SaasCampaign): Promise<void> {
  const result = await db.execute({
    sql: `SELECT id, company_name, contact_name, contact_title
          FROM saas_prospects
          WHERE campaign_id = ? AND status = 'pending' AND (personalized_message IS NULL OR personalized_message = '')
          LIMIT ?`,
    args: [campaign.id, PROSPECTS_PER_BATCH],
  });
  const prospects = result.rows as any[];

  if (prospects.length === 0) {
    log('DEBUG', `No pending prospects needing messages for campaign "${campaign.name}"`);
    return;
  }

  const prospectDetails = prospects
    .map((p: any) => `- ${p.company_name} / ${p.contact_name} (${p.contact_title || 'Unknown title'}) [${p.id}]`)
    .join('\n');

  const description = `Write personalized connection messages for ${prospects.length} prospects in campaign "${campaign.name}" (${campaign.id})

Prospects:
${prospectDetails}

For each prospect, write:
1. A personalized connection request message (max 300 chars for LinkedIn)
2. A follow-up message for Day 2 after acceptance
3. A follow-up message for Day 4 after acceptance

Update the saas_prospects table:
- UPDATE saas_prospects SET personalized_message = '...' WHERE id = '...'
- UPDATE saas_prospects SET follow_up_day_2 = '...' WHERE id = '...'
- UPDATE saas_prospects SET follow_up_day_4 = '...' WHERE id = '...'

Also insert into prospect_messages table:
- INSERT INTO prospect_messages (id, lead_id, campaign_id, step, message_body, status) VALUES (...)`;

  await createAgentTask(
    'agent-content-strategist',
    `Write Messages for ${campaign.name} [${campaign.id}]`,
    description
  );
}

/**
 * Step 3: Trigger Operations Manager to schedule daily outreach.
 * Queues 5 prospects per day from the ready-to-send pool.
 */
async function triggerOperationsManager(campaign: SaasCampaign): Promise<void> {
  const result = await db.execute({
    sql: `SELECT id, company_name, contact_name
          FROM saas_prospects
          WHERE campaign_id = ? AND status = 'pending'
            AND personalized_message IS NOT NULL AND personalized_message != ''
          LIMIT ?`,
    args: [campaign.id, DAILY_OUTREACH_LIMIT],
  });
  const readyProspects = result.rows as any[];

  if (readyProspects.length === 0) {
    log('DEBUG', `No ready prospects to schedule for campaign "${campaign.name}"`);
    return;
  }

  const prospectList = readyProspects
    .map((p: any) => `- ${p.company_name} / ${p.contact_name} [${p.id}]`)
    .join('\n');

  const description = `Schedule daily outreach for campaign "${campaign.name}" (${campaign.id})

Today's batch of ${readyProspects.length} prospects to inject into the dashboard queue:
${prospectList}

For each prospect:
1. Set status to 'queued' so they appear in the dashboard's prospect queue
2. Log to daily_metrics that ${readyProspects.length} prospects are queued for today

SQL to run:
- UPDATE saas_prospects SET status = 'queued' WHERE id IN (${readyProspects.map(() => '?').join(',')})`;

  await createAgentTask(
    'agent-operations-manager',
    `Schedule Outreach for ${campaign.name} [${campaign.id}]`,
    description
  );
}

// ─── Campaign State Machine ──────────────────────────────────

/**
 * Determine which stage a campaign is at and trigger the next step.
 * Stages: new -> researching -> writing -> scheduling -> queued
 */
const processedCampaigns = new Set<string>();

async function processCampaign(campaign: SaasCampaign): Promise<void> {
  log('INFO', `Processing campaign: "${campaign.name}" (${campaign.id})`);

  const prospectCount = await getProspectCount(campaign.id);

  // Check if we already have prospects (campaign is past the research phase)
  if (prospectCount === 0) {
    // Check if researcher task was already created for this campaign
    const researcherTasks = await getProcessedTasks(campaign.id, 'Research');
    if (researcherTasks === 0) {
      log('INFO', `Step 1: Triggering Researcher for "${campaign.name}"`);
      await triggerResearcher(campaign);
    } else {
      log('DEBUG', `Researcher task for "${campaign.name}" already completed`);
    }
    return;
  }

  // Check if prospects have personalized messages
  const messagesResult = await db.execute({
    sql: `SELECT COUNT(*) as count FROM saas_prospects
          WHERE campaign_id = ? AND (personalized_message IS NULL OR personalized_message = '')`,
    args: [campaign.id],
  });
  const pendingMessages = (messagesResult.rows[0] as any)?.count || 0;

  if (pendingMessages > 0) {
    // Some prospects still need messages
    const writerTasks = await getProcessedTasks(campaign.id, 'Messages');
    if (writerTasks === 0) {
      log('INFO', `Step 2: Triggering Content Strategist for "${campaign.name}"`);
      await triggerContentStrategist(campaign);
    } else {
      log('DEBUG', `Content Strategist task for "${campaign.name}" already completed`);
    }
    return;
  }

  // Check if prospects are queued for outreach
  const queuedResult = await db.execute({
    sql: `SELECT COUNT(*) as count FROM saas_prospects
          WHERE campaign_id = ? AND status = 'queued'`,
    args: [campaign.id],
  });
  const queuedCount = (queuedResult.rows[0] as any)?.count || 0;

  if (queuedCount < DAILY_OUTREACH_LIMIT) {
    // Need to queue more prospects
    const opsTasks = await getProcessedTasks(campaign.id, 'Schedule');
    if (opsTasks === 0) {
      log('INFO', `Step 3: Triggering Operations Manager for "${campaign.name}"`);
      await triggerOperationsManager(campaign);
    } else {
      log('DEBUG', `Operations Manager task for "${campaign.name}" already completed`);
    }
    return;
  }

  log('INFO', `Campaign "${campaign.name}" fully processed. ${queuedCount} prospects queued.`);
  processedCampaigns.add(campaign.id);
}

// ─── Main Loop ───────────────────────────────────────────────

async function orchestratorLoop(): Promise<void> {
  log('INFO', '========================================');
  log('INFO', 'Agent Orchestrator started');
  log('INFO', `Poll interval: ${POLL_INTERVAL_MS / 1000}s`);
  log('INFO', `Prospects per batch: ${PROSPECTS_PER_BATCH}`);
  log('INFO', `Daily outreach limit: ${DAILY_OUTREACH_LIMIT}`);
  log('INFO', '========================================');

  const poll = async () => {
    try {
      const campaigns = await getActiveCampaigns();
      log('INFO', `Found ${campaigns.length} active campaign(s) to process`);

      for (const campaign of campaigns) {
        if (processedCampaigns.has(campaign.id)) {
          continue; // Already fully processed
        }
        try {
          await processCampaign(campaign);
        } catch (err: any) {
          log('ERROR', `Error processing campaign "${campaign.name}": ${err.message}`);
        }
      }
    } catch (err: any) {
      log('ERROR', `Poll cycle failed: ${err.message}`);
    } finally {
      setTimeout(poll, POLL_INTERVAL_MS);
    }
  };

  // Start the first poll cycle
  await poll();
}

// ─── Start ───────────────────────────────────────────────────
orchestratorLoop().catch((err) => {
  log('ERROR', `Fatal orchestrator error: ${err.message}`);
  process.exit(1);
});

// ─── Graceful Shutdown ───────────────────────────────────────
process.on('SIGINT', () => {
  log('INFO', 'Shutting down orchestrator gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  log('INFO', 'Shutting down orchestrator gracefully...');
  process.exit(0);
});