import { Router } from 'express';
import { checkDatabaseHealth } from '../config/database';
import { PAYMENT_METHOD_OPTIONS } from '../constants/paymentMethods';
import { createDatabaseRateLimiter } from '../middlewares/rateLimit.middleware';
import { hotelService } from '../services/hotel.service';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import adminRoutes from './admin.routes';
import amenityRoutes from './amenity.routes';
import authRoutes from './auth.routes';
import bookingRoutes from './booking.routes';
import contactRoutes from './contact.routes';
import guestRoutes from './guest.routes';
import reservationRoutes from './reservation.routes';
import roomRoutes from './room.routes';

const router = Router();
const authLimiter = createDatabaseRateLimiter({ max: 20, windowMs: 10 * 60_000, keyPrefix: 'auth' });

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    await checkDatabaseHealth();
    res.status(200).json(
      new ApiResponse(
        200,
        { status: 'ok', database: 'connected', service: 'grace-suites-backend' },
        'API is healthy',
      ),
    );
  }),
);

router.get(
  '/hotel',
  asyncHandler(async (_req, res) => {
    const hotel = await hotelService.getMainHotelInfo();
    res.status(200).json(new ApiResponse(200, hotel, 'Hotel information fetched successfully'));
  }),
);

router.get('/payments/methods', (_req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, PAYMENT_METHOD_OPTIONS, 'Payment methods fetched successfully'));
});

router.use('/auth', authLimiter, authRoutes);
router.use('/rooms', roomRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reservations', reservationRoutes);
router.use('/amenities', amenityRoutes);
router.use('/contact', contactRoutes);
router.use('/guests', guestRoutes);
router.use('/admin', adminRoutes);

export default router;
