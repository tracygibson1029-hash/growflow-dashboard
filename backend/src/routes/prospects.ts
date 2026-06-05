import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as prospectService from '../services/prospectService.js';

const router = Router();

router.use(authenticate);

// List prospects for a specific campaign
router.get('/campaign/:campaignId', async (req: Request, res: Response) => {
  try {
    const { campaignId } = req.params;
    const { status, search, sort, page, limit } = req.query;
    const result = await prospectService.listProspects(campaignId, {
      status: status as string,
      search: search as string,
      sort: sort as string,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// Master prospect list
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, search, sort, page, limit } = req.query;
    // For simplicity, uses a generic campaign lookup
    // In full implementation, we'd query across all user's campaigns
    const result = await prospectService.listProspects('all', {
      status: status as string,
      search: search as string,
      sort: sort as string,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// Mark prospect as sent
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (status === 'sent') {
      // We need the campaign_id - in full implementation, look it up from the lead
      await prospectService.markProspectSent(id, req.user!.clientId, '');
    } else {
      // For other status updates, we'd use a general update
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;