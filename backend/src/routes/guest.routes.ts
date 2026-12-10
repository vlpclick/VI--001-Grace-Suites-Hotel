import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/ApiResponse';

const router = Router();

router.get('/me', authenticate, (_req, res) => {
  res.status(200).json(new ApiResponse(200, { message: 'Guest profile endpoint' }));
});

export default router;
