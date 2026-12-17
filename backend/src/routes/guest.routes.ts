import { Router } from 'express';
import { AuthenticatedRequest, authenticate } from '../middlewares/auth.middleware';
import { authService } from '../services/auth.service';
import { bookingService } from '../services/booking.service';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const profile = req.user ? await authService.getProfile(req.user.id, req.user.email) : null;
    res.status(200).json(
      new ApiResponse(
        200,
        profile ?? req.user,
        'Guest profile fetched successfully',
      ),
    );
  }),
);

router.get(
  '/me/bookings',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const email = req.user?.email ?? '';
    const bookings = email ? await bookingService.listReservationsForGuest(email) : [];
    res.status(200).json(new ApiResponse(200, bookings, 'Guest bookings fetched successfully'));
  }),
);

export default router;
