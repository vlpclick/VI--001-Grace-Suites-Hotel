import { Router } from 'express';
import { createBooking } from '../controllers/booking.controller';
import { createRateLimiter } from '../middlewares/rateLimit.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createBookingValidator } from '../validators/booking.validator';

const router = Router();
const bookingLimiter = createRateLimiter({ max: 10, windowMs: 10 * 60_000, keyPrefix: 'booking' });

router.post('/', bookingLimiter, validateBody(createBookingValidator), createBooking);

export default router;
