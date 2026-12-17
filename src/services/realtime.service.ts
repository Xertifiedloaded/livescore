import { Server } from 'socket.io';
import { env } from '../config/env';
import { syncFixtures } from './match.service';

let io: Server | null = null;
let poller: NodeJS.Timeout | null = null;

export const attachSocket = (server: import('http').Server, origins: string[]) => {
  io = new Server(server, {
    cors: { origin: origins, credentials: true },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    socket.emit('connection:ready', { connected: true, timestamp: new Date().toISOString() });
    socket.on('match:subscribe', (providerId: number) => {
      if (Number.isInteger(providerId)) socket.join(`match:${providerId}`);
    });
    socket.on('match:unsubscribe', (providerId: number) => {
      if (Number.isInteger(providerId)) socket.leave(`match:${providerId}`);
    });
    socket.on('league:subscribe', (leagueId: number) => {
      if (Number.isInteger(leagueId)) socket.join(`league:${leagueId}`);
    });
  });

  return io;
};

export const publishMatches = (matches: Array<any>) => {
  if (!io) return;
  for (const match of matches) {
    io.to(`match:${match.providerId}`).emit('match:update', match);
    io.to(`league:${match.leagueId}`).emit('match:update', match);
  }
  io.emit('scores:update', matches);
};

export const startLivePolling = () => {
  if (poller) return;
  const poll = async () => {
    try {
      const matches = await syncFixtures(true);
      publishMatches(matches);
    } catch (error) {
      console.error('Live fixture synchronization failed', error);
    }
  };
  void poll();
  poller = setInterval(poll, env.FOOTBALL_POLL_INTERVAL_MS);
};

export const stopLivePolling = () => {
  if (poller) clearInterval(poller);
  poller = null;
};