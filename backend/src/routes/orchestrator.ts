import { Router, Request, Response } from 'express';

// Lazy import the orchestrator status — it's a singleton
let orchestratorModule: any = null;
function getOrchestratorStatus() {
  try {
    if (!orchestratorModule) {
      // Dynamic import — the orchestrator may or may not be running in this process
      orchestratorModule = require('../workers/agent-orchestrator.js');
    }
    return orchestratorModule.getOrchestratorStatus?.() ?? null;
  } catch {
    // Orchestrator is running as a separate process
    return null;
  }
}

const router = Router();

router.get('/status', (_req: Request, res: Response) => {
  const status = getOrchestratorStatus();
  if (status) {
    res.json({
      service: 'agent-orchestrator',
      running: true,
      ...status,
    });
  } else {
    res.json({
      service: 'agent-orchestrator',
      running: false,
      message: 'Orchestrator is running as a separate process. Check its logs directly.',
      hint: 'Run: npm run orchestrator',
    });
  }
});

export default router;