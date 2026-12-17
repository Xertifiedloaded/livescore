import { Request, Response } from 'express';
import { asyncHandler } from '../core/async-handler';
import * as matchService from '../services/match.service';
import { AppError } from '../core/errors';

export const getMatches = asyncHandler(async (req: Request, res: Response) => {
  const result = await matchService.listMatches({
    date: req.query.date as string,
    live: req.query.live === 'true',
    leagueId: req.query.leagueId ? Number(req.query.leagueId) : undefined,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 50,
  });
  res.json({ success: true, data: result });
});

export const getMatch = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.providerId);
  if (!Number.isInteger(id)) throw new AppError(400, 'Invalid match id');
  const match = await matchService.getMatch(id);
  if (!match) throw new AppError(404, 'Match not found');
  res.json({ success: true, data: match });
});

export const syncMatches = asyncHandler(async (_req: Request, res: Response) => {
  const matches = await matchService.syncFixtures(false);
  res.json({ success: true, data: { synced: matches.length } });
});