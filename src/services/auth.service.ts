import { UserRole } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../core/errors';
import { comparePassword, hashPassword } from '../utils/password';
import { hashToken, randomToken, signAccessToken, signRefreshToken } from '../utils/tokens';
import { sendEmail } from '../utils/email';
import { env } from '../config/env';

const publicUser = (user: { id: string; name: string; email: string; role: UserRole; avatar: string | null }) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
});

const issueSession = async (user: { id: string; email: string; role: UserRole }) => {
  const payload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashToken(refreshToken) },
  });
  return { accessToken, refreshToken };
};

export const register = async (input: { name: string; email: string; password: string }) => {
  const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) throw new AppError(409, 'An account with this email already exists');
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: await hashPassword(input.password),
    },
  });
  const verificationToken = randomToken();
  await sendEmail(
    user.email,
    'Verify your LiveScore account',
    `<p>Welcome ${user.name}. Verify your email using this link:</p><a href="${env.CLIENT_URL}/verify-email?token=${verificationToken}">Verify email</a>`,
  ).catch(() => undefined);
  return { user: publicUser(user), ...(await issueSession(user)) };
};

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user?.passwordHash || !(await comparePassword(password, user.passwordHash))) {
    throw new AppError(401, 'Invalid email or password');
  }
  return { user: publicUser(user), ...(await issueSession(user)) };
};

export const refresh = async (token: string) => {
  const jwt = await import('jsonwebtoken');
  let payload: { sub: string };
  try {
    payload = jwt.default.verify(token, env.JWT_REFRESH_SECRET) as { sub: string };
  } catch {
    throw new AppError(401, 'Invalid refresh token');
  }
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user?.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    throw new AppError(401, 'Refresh token has been revoked');
  }
  return { user: publicUser(user), ...(await issueSession(user)) };
};

export const logout = async (userId: string) =>
  prisma.user.update({ where: { id: userId }, data: { refreshTokenHash: null } });

export const forgotPassword = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return;
  const token = randomToken();
  await prisma.passwordReset.create({
    data: { email: user.email, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
  });
  await sendEmail(
    user.email,
    'Reset your LiveScore password',
    `<p>Use the link below to reset your password. It expires in 30 minutes.</p><a href="${env.CLIENT_URL}/reset-password?token=${token}">Reset password</a>`,
  );
};

export const resetPassword = async (token: string, password: string) => {
  const record = await prisma.passwordReset.findFirst({
    where: { tokenHash: hashToken(token), usedAt: null, expiresAt: { gt: new Date() } },
  });
  if (!record) throw new AppError(400, 'Reset link is invalid or expired');
  const user = await prisma.user.findUnique({ where: { email: record.email } });
  if (!user) throw new AppError(400, 'Reset link is invalid or expired');
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(password), refreshTokenHash: null },
    }),
    prisma.passwordReset.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
};

export const googleLogin = async (profile: { sub: string; email: string; name: string; picture?: string }) => {
  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId: profile.sub }, { email: profile.email.toLowerCase() }] },
  });
  if (!user) {
    user = await prisma.user.create({
      data: {
        googleId: profile.sub,
        email: profile.email.toLowerCase(),
        name: profile.name,
        avatar: profile.picture,
        isEmailVerified: true,
      },
    });
  } else if (!user.googleId) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: profile.sub, isEmailVerified: true, avatar: profile.picture ?? user.avatar },
    });
  }
  return { user: publicUser(user), ...(await issueSession(user)) };
};