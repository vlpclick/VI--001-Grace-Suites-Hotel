import { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { contactService, type LeadStatus } from '../services/contact.service';
import { roomService } from '../services/room.service';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getAdminOverview = asyncHandler(async (_req: Request, res: Response) => {
  const [leads, reservations, rates] = await Promise.all([
    contactService.listInquiries(),
    bookingService.listAllReservations(),
    roomService.listRates(),
  ]);
  res.status(200).json(new ApiResponse(200, { leads, reservations, rates }, 'Admin overview fetched.'));
});

export const listAdminLeads = asyncHandler(async (_req: Request, res: Response) => {
  const leads = await contactService.listInquiries();
  res.status(200).json(new ApiResponse(200, leads, 'Leads fetched.'));
});

export const updateAdminLeadStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  const status = req.body?.status as LeadStatus;
  const updated = await contactService.updateInquiryStatus(id, status);
  res.status(200).json(new ApiResponse(200, updated, 'Lead status updated.'));
});

export const listAdminRooms = asyncHandler(async (_req: Request, res: Response) => {
  const rates = await roomService.listRates();
  res.status(200).json(new ApiResponse(200, rates, 'Room rates fetched.'));
});

export const updateAdminRooms = asyncHandler(async (req: Request, res: Response) => {
  const rates = await roomService.updateRates(req.body?.rates ?? req.body);
  res.status(200).json(new ApiResponse(200, rates, 'Room rates updated.'));
});

export const syncAdminRooms = asyncHandler(async (req: Request, res: Response) => {
  const rates = await roomService.syncCatalog(req.body?.rooms ?? req.body);
  res.status(200).json(new ApiResponse(200, rates, 'Room catalog synced.'));
});

export const listAdminReservations = asyncHandler(async (_req: Request, res: Response) => {
  const reservations = await bookingService.listAllReservations();
  res.status(200).json(new ApiResponse(200, reservations, 'Reservations fetched.'));
});

export const updateAdminReservationStatus = asyncHandler(async (req: Request, res: Response) => {
  const reference = String(req.params.reference ?? '');
  const status = req.body?.status;
  if (status !== 'confirmed' && status !== 'cancelled') {
    throw new ApiError(400, 'Status must be confirmed or cancelled.');
  }
  const updated = await bookingService.updateReservationStatus(reference, status);
  res.status(200).json(new ApiResponse(200, updated, 'Reservation status updated.'));
});
