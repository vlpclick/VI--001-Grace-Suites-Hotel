import { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { emailService } from '../services/email.service';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await bookingService.createBooking(req.body);
  await emailService.sendBookingConfirmation(booking.guestEmail, booking.bookingReference);
  res.status(201).json(new ApiResponse(201, booking, 'Booking confirmed successfully'));
});
