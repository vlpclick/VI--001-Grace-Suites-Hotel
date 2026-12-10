import { Router } from 'express';
import amenityRoutes from './amenity.routes';
import authRoutes from './auth.routes';
import bookingRoutes from './booking.routes';
import contactRoutes from './contact.routes';
import guestRoutes from './guest.routes';
import roomRoutes from './room.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'grace-suites-backend' });
});

router.use('/auth', authRoutes);
router.use('/rooms', roomRoutes);
router.use('/bookings', bookingRoutes);
router.use('/amenities', amenityRoutes);
router.use('/contact', contactRoutes);
router.use('/guests', guestRoutes);

export default router;
