import { MatchStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { fetchFixtures, fetchLiveFixtures } from './football-provider.service';

const mapStatus = (short: string): MatchStatus => {
  const supported = ['TBD', 'NS', 'LIVE', 'HT', 'FT', 'AET', 'PEN', 'PST', 'CANC', 'ABD', 'AWD', 'WO'];
  if (['1H', '2H', 'ET', 'BT'].includes(short)) return 'LIVE';
  return (supported.includes(short) ? short : 'NS') as MatchStatus;
};

const normalizeFixture = (item: any) => ({
  providerId: item.fixture.id,
  leagueId: item.league.id,
  leagueName: item.league.name,
  country: item.league.country ?? null,
  season: item.league.season ?? null,
  round: item.league.round ?? null,
  homeTeamId: item.teams.home.id,
  homeTeam: item.teams.home.name,
  homeLogo: item.teams.home.logo ?? null,
  awayTeamId: item.teams.away.id,
  awayTeam: item.teams.away.name,
  awayLogo: item.teams.away.logo ?? null,
  homeGoals: item.goals.home,
  awayGoals: item.goals.away,
  elapsed: item.fixture.status.elapsed,
  status: mapStatus(item.fixture.status.short),
  kickoff: new Date(item.fixture.date),
  venue: item.fixture.venue?.name ?? null,
  referee: item.fixture.referee ?? null,
  raw: item,
  providerUpdatedAt: new Date(),
});

export const syncFixtures = async (liveOnly = false) => {
  const fixtures = liveOnly ? await fetchLiveFixtures() : await fetchFixtures();
  const saved = [];
  for (const fixture of fixtures) {
    const data = normalizeFixture(fixture);
    saved.push(await prisma.match.upsert({
      where: { providerId: data.providerId },
      create: data,
      update: data,
    }));
  }
  return saved;
};

export const listMatches = async (query: {
  date?: string;
  live?: boolean;
  leagueId?: number;
  page?: number;
  limit?: number;
}) => {
  const where: any = {};
  if (query.date) {
    const start = new Date(`${query.date}T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    where.kickoff = { gte: start, lt: end };
  }
  if (query.live) where.status = { in: ['LIVE', 'HT', 'PEN'] };
  if (query.leagueId) where.leagueId = query.leagueId;
  const page = query.page ?? 1;
  const limit = Math.min(query.limit ?? 50, 100);
  const [matches, total] = await Promise.all([
    prisma.match.findMany({ where, orderBy: { kickoff: 'asc' }, skip: (page - 1) * limit, take: limit }),
    prisma.match.count({ where }),
  ]);
  return { matches, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getMatch = (providerId: number) =>
  prisma.match.findUnique({ where: { providerId } });