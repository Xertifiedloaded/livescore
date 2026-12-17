import { Request, Response } from 'express';
import { asyncHandler } from '../core/async-handler';
import { prisma } from '../config/database';
import { AppError } from '../core/errors';

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, name: true, email: true, role: true, avatar: true, isEmailVerified: true, createdAt: true },
  });
  if (!user) throw new AppError(404, 'User not found');
  res.json({ success: true, data: user });
});

export const getFavorites = asyncHandler(async (req: Request, res: Response) => {
  const favorites = await prisma.favoriteTeam.findMany({ where: { userId: req.user!.id } });
  res.json({ success: true, data: favorites });
});

export const addFavorite = asyncHandler(async (req: Request, res: Response) => {
  const favorite = await prisma.favoriteTeam.upsert({
    where: { userId_teamId: { userId: req.user!.id, teamId: req.body.teamId } },
    create: { userId: req.user!.id, teamId: req.body.teamId, teamName: req.body.teamName },
    update: { teamName: req.body.teamName },
  });
  res.status(201).json({ success: true, data: favorite });
});

export const removeFavorite = asyncHandler(async (req: Request, res: Response) => {
  await prisma.favoriteTeam.deleteMany({
    where: { userId: req.user!.id, teamId: Number(req.params.teamId) },
  });
  res.json({ success: true, message: 'Favorite removed' });
});