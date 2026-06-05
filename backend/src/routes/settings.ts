import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getUserById } from '../services/authService.js';

const router = Router();

router.use(authenticate);

router.get('/profile', async (req: Request, res: Response) => {
  try {
    const user = await getUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/profile', async (req: Request, res: Response) => {
  try {
    // In full implementation, update user profile fields
    const user = await getUserById(req.user!.userId);
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

export default router;