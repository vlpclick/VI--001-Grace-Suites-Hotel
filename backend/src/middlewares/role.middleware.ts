import { NextFunction, Response } from 'express';
import { UserRole } from '../constants/roles';
import { ApiError } from '../utils/ApiError';
import { AuthenticatedRequest } from './auth.middleware';

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action.'));
      return;
    }

    next();
  };
}
