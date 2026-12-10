import { Request, Response } from 'express';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const submitContactInquiry = asyncHandler(async (req: Request, res: Response) => {
  const inquiry = {
    id: `inq_${Date.now()}`,
    ...req.body,
    createdAt: new Date(),
  };

  res.status(201).json(new ApiResponse(201, inquiry, 'Inquiry received. Our concierge will respond shortly.'));
});
