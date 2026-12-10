import { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps async Express route handlers and forwards rejections to error middleware.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
