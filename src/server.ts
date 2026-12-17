import http from 'http';
import app from './app';
import { env } from './config/env';
import { connectDatabase, prisma } from './config/database';
import { attachSocket, startLivePolling, stopLivePolling } from './services/realtime.service';

const server = http.createServer(app);

const bootstrap = async () => {
  await connectDatabase();
  attachSocket(server, env.CORS_ORIGINS.split(',').map((origin) => origin.trim()));
  server.listen(env.PORT, () => {
    console.log(`LiveScore API running at ${env.API_BASE_URL}`);
    startLivePolling();
  });
};

const shutdown = async () => {
  stopLivePolling();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

bootstrap().catch(async (error) => {
  console.error('Server startup failed', error);
  await prisma.$disconnect();
  process.exit(1);
});