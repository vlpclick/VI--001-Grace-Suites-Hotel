import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

export type ValidationRule = (body: Record<string, unknown>) => string | null;

export function validateBody(rules: ValidationRule[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const errors = rules
      .map((rule) => rule(body))
      .filter((message): message is string => Boolean(message));

    if (errors.length > 0) {
      next(new ApiError(400, 'Validation failed', errors));
      return;
    }

    next();
  };
}
