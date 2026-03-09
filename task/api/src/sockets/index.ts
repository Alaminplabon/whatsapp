import { Server as SocketIOServer } from 'socket.io';
import { logger } from '../utils/logger';

export function setupSocketHandlers(io: SocketIOServer): void {
  io.on('connection', (socket) => {
    logger.info({ socketId: socket.id }, 'Client connected via Socket.IO');

    socket.on('disconnect', () => {
      logger.info({ socketId: socket.id }, 'Client disconnected');
    });
  });
}
