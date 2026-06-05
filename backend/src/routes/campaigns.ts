import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as campaignService from '../services/campaignService.js';

const router = Router();

router.use(authenticate);

router.get('/', async (req: Request, res: Response) => {
  try {
    const campaigns = await campaignService.listCampaigns(req.user!.clientId);
    res.json(campaigns);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const campaign = await campaignService.getCampaign(req.params.id);
    if (!campaign) {
      res.status(404).json({ message: 'Campaign not found' });
      return;
    }
    res.json(campaign);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, target_audience, outreach_volume_target, start_date } = req.body;
    const campaign = await campaignService.createCampaign({
      clientId: req.user!.clientId,
      title,
      targetAudience: target_audience,
      volumeTarget: outreach_volume_target,
      startDate: start_date,
    });
    res.status(201).json(campaign);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const campaign = await campaignService.updateCampaign(req.params.id, req.body);
    if (!campaign) {
      res.status(404).json({ message: 'Campaign not found' });
      return;
    }
    res.json(campaign);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await campaignService.deleteCampaign(req.params.id);
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

export default router;