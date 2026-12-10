import { NextFunction, Request, Response } from 'express';

/**
 * Placeholder rate limiter middleware.
 * Swap with `express-rate-limit` backed by Redis in production.
 */
export function rateLimiter(_req: Request, _res: Response, next: NextFunction): void {
  next();
}
