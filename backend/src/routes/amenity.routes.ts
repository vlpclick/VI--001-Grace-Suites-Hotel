import { Router } from 'express';
import { ApiResponse } from '../utils/ApiResponse';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json(
    new ApiResponse(200, [
      { id: 'am_spa', name: 'Grace Wellness Spa', category: 'wellness' },
      { id: 'am_dining', name: 'The Veranda Dining', category: 'dining' },
      { id: 'am_pool', name: 'Rooftop Infinity Pool', category: 'wellness' },
    ])
  );
});

export default router;
