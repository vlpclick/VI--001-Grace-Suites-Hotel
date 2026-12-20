import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { authService } from '../services/auth.service';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.register(req.body);
  res.status(201).json(new ApiResponse(201, user, 'Account created successfully'));
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const session = await authService.login(req.body);
  res.status(200).json(new ApiResponse(200, session, 'Logged in successfully'));
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const session = await authService.refresh(String(req.body?.refreshToken ?? ''));
  res.status(200).json(new ApiResponse(200, session, 'Session refreshed successfully'));
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await authService.logout(
    req.user?.id ?? '',
    req.user?.sessionId ?? '',
    req.body?.allDevices === true,
  );
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.forgotPassword(String(req.body?.email ?? ''));
  res.status(200).json(
    new ApiResponse(200, null, 'If an account exists, password reset instructions have been sent.'),
  );
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(
    String(req.body?.token ?? ''),
    String(req.body?.password ?? ''),
  );
  res.status(200).json(new ApiResponse(200, null, 'Password updated successfully'));
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  await authService.verifyEmail(String(req.body?.token ?? ''));
  res.status(200).json(new ApiResponse(200, null, 'Email verified successfully'));
});

export const resendVerification = asyncHandler(async (req: Request, res: Response) => {
  await authService.resendVerification(String(req.body?.email ?? ''));
  res.status(200).json(
    new ApiResponse(200, null, 'If the account needs verification, instructions have been sent.'),
  );
});
