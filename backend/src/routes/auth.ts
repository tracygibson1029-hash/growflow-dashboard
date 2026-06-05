import { Router, Request, Response } from 'express';
import { registerUser, loginUser, getUserById } from '../services/authService.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  validate([
    { field: 'email', type: 'string', required: true },
    { field: 'password', type: 'string', required: true, minLength: 8 },
    { field: 'name', type: 'string', required: true, minLength: 1 },
  ]),
  async (req: Request, res: Response) => {
    try {
      const { email, password, name, company } = req.body;
      const result = await registerUser(email, password, name, company);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
);

router.post(
  '/login',
  validate([
    { field: 'email', type: 'string', required: true },
    { field: 'password', type: 'string', required: true },
  ]),
  async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const result = await loginUser(email, password);
      res.json(result);
    } catch (err: any) {
      res.status(401).json({ message: err.message });
    }
  }
);

router.get('/me', authenticate, async (req: Request, res: Response) => {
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

export default router;