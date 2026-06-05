import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as analyticsService from '../services/analyticsService.js';

const router = Router();

router.use(authenticate);

router.get('/summary', async (req: Request, res: Response) => {
  try {
    const summary = await analyticsService.getAnalyticsSummary(req.user!.clientId);
    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:campaignId', async (req: Request, res: Response) => {
  try {
    const summary = await analyticsService.getAnalyticsSummary(req.user!.clientId, req.params.campaignId);
    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/timeline', async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query;
    res.json({
      message: 'Timeline data available once daily_metrics are populated',
      from: from || 'not specified',
      to: to || 'not specified',
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

export default router;