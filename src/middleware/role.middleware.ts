import { UserRole } from '@prisma/client';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../core/errors';

export const authorize = (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, 'Authentication required'));
    if (!roles.includes(req.user.role)) return next(new AppError(403, 'Insufficient permissions'));
    next();
  };