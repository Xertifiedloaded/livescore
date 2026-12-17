import { Response } from 'express';
import { env } from '../config/env';

export const setRefreshCookie = (res: Response, token: string) =>
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth',
  });

export const clearRefreshCookie = (res: Response) =>
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });