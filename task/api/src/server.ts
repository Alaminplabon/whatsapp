import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { whatsappClient } from './whatsapp/client';
import { setMessageServiceIO } from './services/messageService';
import { setupSocketHandlers } from './sockets';
import { logger } from './utils/logger';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: { origin: env.corsOrigin, methods: ['GET', 'POST'] },
  });

  setupSocketHandlers(io);
  whatsappClient.setSocketIO(io);
  setMessageServiceIO(io);

  await whatsappClient.initialize();

  server.listen(env.port, () => {
    logger.info({ port: env.port }, 'Server started');
  });

  const shutdown = async () => {
    logger.info('Shutting down...');
    await whatsappClient.disconnect();
    server.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
