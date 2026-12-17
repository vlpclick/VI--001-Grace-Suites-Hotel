import { Request, Response } from 'express';
import { contactService } from '../services/contact.service';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const submitContactInquiry = asyncHandler(async (req: Request, res: Response) => {
  const inquiry = await contactService.submitInquiry(req.body);
  res
    .status(201)
    .json(new ApiResponse(201, inquiry, 'Inquiry received. Our concierge will respond shortly.'));
});
