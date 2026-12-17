import { Router } from 'express';
import { cancelReservation, lookupReservation } from '../controllers/booking.controller';
import { createRateLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();
const lookupLimiter = createRateLimiter({ max: 8, windowMs: 10 * 60_000, keyPrefix: 'res-lookup' });
const cancelLimiter = createRateLimiter({ max: 5, windowMs: 10 * 60_000, keyPrefix: 'res-cancel' });

router.post('/lookup', lookupLimiter, lookupReservation);
router.post('/cancel', cancelLimiter, cancelReservation);

export default router;
