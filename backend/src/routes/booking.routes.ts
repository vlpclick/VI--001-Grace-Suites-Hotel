import { Router } from 'express';
import { createBooking } from '../controllers/booking.controller';
import { validateBody } from '../middlewares/validate.middleware';
import { createBookingValidator } from '../validators/booking.validator';

const router = Router();

router.post('/', validateBody(createBookingValidator), createBooking);

export default router;
