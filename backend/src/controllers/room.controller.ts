import { Request, Response } from 'express';
import { roomService } from '../services/room.service';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { isValidDateRange } from '../utils/date.util';

export const getRooms = asyncHandler(async (_req: Request, res: Response) => {
  const rooms = await roomService.listRooms();
  res.status(200).json(new ApiResponse(200, rooms, 'Rooms fetched successfully'));
});

export const getRoomBySlug = asyncHandler(async (req: Request, res: Response) => {
  const room = await roomService.getRoomBySlug(String(req.params.slug));
  if (!room) {
    throw new ApiError(404, 'Room not found');
  }
  res.status(200).json(new ApiResponse(200, room, 'Room fetched successfully'));
});

export const getAvailableRooms = asyncHandler(async (req: Request, res: Response) => {
  const checkInDate = req.query.checkInDate;
  const checkOutDate = req.query.checkOutDate;
  const guestsQuery = req.query.guestsCount;

  if (typeof checkInDate !== 'string' || typeof checkOutDate !== 'string') {
    throw new ApiError(400, 'checkInDate and checkOutDate query parameters are required');
  }

  if (
    guestsQuery !== undefined &&
    (typeof guestsQuery !== 'string' ||
      !/^[1-9]\d*$/.test(guestsQuery) ||
      !Number.isSafeInteger(Number(guestsQuery)))
  ) {
    throw new ApiError(400, 'guestsCount must be a positive integer');
  }

  if (!isValidDateRange(checkInDate, checkOutDate)) {
    throw new ApiError(400, 'Dates must be valid and check-out must be after check-in');
  }

  const guestsCount = guestsQuery === undefined ? 1 : Number(guestsQuery);
  const rooms = await roomService.findAvailableRooms(checkInDate, checkOutDate, guestsCount);
  res.status(200).json(new ApiResponse(200, rooms, 'Available rooms fetched successfully'));
});
