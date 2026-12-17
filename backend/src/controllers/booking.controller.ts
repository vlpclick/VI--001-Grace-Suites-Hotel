import { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { emailService } from '../services/email.service';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await bookingService.createBooking(req.body);
  await emailService.sendBookingConfirmation(booking.guestEmail, booking.reference);
  res.status(201).json(new ApiResponse(201, booking, 'Reservation request received.'));
});

export const lookupReservation = asyncHandler(async (req: Request, res: Response) => {
  const reference = typeof req.body?.reference === 'string' ? req.body.reference : '';
  const email = typeof req.body?.email === 'string' ? req.body.email : '';
  if (!reference.trim() || !email.trim()) {
    throw new ApiError(400, 'Reservation reference and email are required.');
  }
  const reservation = await bookingService.lookupPublicReservation(reference, email);
  res.status(200).json(new ApiResponse(200, reservation, 'Reservation found.'));
});

export const cancelReservation = asyncHandler(async (req: Request, res: Response) => {
  const reference = typeof req.body?.reference === 'string' ? req.body.reference : '';
  const email = typeof req.body?.email === 'string' ? req.body.email : '';
  const reason = typeof req.body?.reason === 'string' ? req.body.reason : undefined;
  if (!reference.trim() || !email.trim()) {
    throw new ApiError(400, 'Reservation reference and email are required.');
  }
  const reservation = await bookingService.cancelPublicReservation(reference, email, reason);
  res.status(200).json(new ApiResponse(200, reservation, 'Reservation cancelled.'));
});
