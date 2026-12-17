import { Request, Response } from 'express';
import { asyncHandler } from '../core/async-handler';
import * as authService from '../services/auth.service';
import { clearRefreshCookie, setRefreshCookie } from '../utils/cookies';
import { googleClient } from '../config/google';
import { env } from '../config/env';
import { AppError } from '../core/errors';

const respond = (res: Response, result: Awaited<ReturnType<typeof authService.login>>) => {
  setRefreshCookie(res, result.refreshToken);
  res.status(200).json({ success: true, data: { user: result.user, accessToken: result.accessToken } });
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  setRefreshCookie(res, result.refreshToken);
  res.status(201).json({ success: true, data: { user: result.user, accessToken: result.accessToken } });
});

export const login = asyncHandler(async (req: Request, res: Response) =>
  respond(res, await authService.login(req.body.email, req.body.password)),
);

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new AppError(401, 'Refresh token required');
  const result = await authService.refresh(token);
  respond(res, result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user) await authService.logout(req.user.id);
  clearRefreshCookie(res);
  res.status(200).json({ success: true, message: 'Logged out' });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.forgotPassword(req.body.email);
  res.status(200).json({ success: true, message: 'If the account exists, a reset link has been sent' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body.token, req.body.password);
  res.status(200).json({ success: true, message: 'Password updated successfully' });
});

export const googleStart = (_req: Request, res: Response) => {
  const url = googleClient.generateAuthUrl({
    access_type: 'offline',
    scope: ['openid', 'email', 'profile'],
    prompt: 'select_account',
  });
  res.redirect(url);
};

export const googleCallback = asyncHandler(async (req: Request, res: Response) => {
  const code = String(req.query.code ?? '');
  if (!code) throw new AppError(400, 'Google authorization code missing');
  const { tokens } = await googleClient.getToken(code);
  if (!tokens.id_token) throw new AppError(401, 'Google identity token missing');
  const ticket = await googleClient.verifyIdToken({ idToken: tokens.id_token, audience: env.GOOGLE_CLIENT_ID });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || !payload.name || !payload.email_verified) {
    throw new AppError(401, 'Google account could not be verified');
  }
  const result = await authService.googleLogin({
    sub: payload.sub,
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
  });
  setRefreshCookie(res, result.refreshToken);
  res.redirect(`${env.CLIENT_URL}/oauth/callback?accessToken=${encodeURIComponent(result.accessToken)}`);
});