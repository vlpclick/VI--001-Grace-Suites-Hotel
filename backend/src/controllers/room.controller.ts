import { Request, Response } from 'express';
import { roomService } from '../services/room.service';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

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
