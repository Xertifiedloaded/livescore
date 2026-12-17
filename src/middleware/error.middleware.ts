import { Request, Response, NextFunction } from 'express';
import { AppError } from '../core/errors';
import { env } from '../config/env';

export const notFound = (_req: Request, _res: Response, next: NextFunction) =>
  next(new AppError(404, 'Route not found'));

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const status = error instanceof AppError ? error.statusCode : 500;
  res.status(status).json({
    success: false,
    message: status === 500 && env.NODE_ENV === 'production' ? 'Internal server error' : error.message,
  });
};