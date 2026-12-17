import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import { logger } from '../config/logger';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const message =
    err instanceof ApiError
      ? err.message
      : env.nodeEnv === 'production'
        ? 'Internal Server Error'
        : err.message || 'Internal Server Error';

  if (statusCode >= 500) {
    logger.error(err.message || 'Internal Server Error', { stack: err.stack });
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(err instanceof ApiError && err.details ? { details: err.details } : {}),
  });
}
