import { whatsappClient } from '../whatsapp/client';
import { MessageLog } from '../models/MessageLog';
import { MessageQueue } from '../queue/messageQueue';
import { ServiceUnavailableError } from '../utils/errors';
import { logger } from '../utils/logger';
import type { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

const messageQueue = new MessageQueue(async (phone, message) => {
  await whatsappClient.sendMessage(phone, message);
}, 5);

export function setMessageServiceIO(socketIO: SocketIOServer): void {
  io = socketIO;
}

export async function sendMessage(phone: string, message: string): Promise<void> {
  if (!whatsappClient.isConnected) {
    throw new ServiceUnavailableError();
  }

  const log = await MessageLog.create({ phone, message, status: 'queued' });

  try {
    await messageQueue.add(phone, message);
    log.status = 'sent';
    await log.save();
    logger.info({ phone, logId: log._id }, 'Message sent successfully');
    io?.emit('message_status', { id: log._id, phone, status: 'sent' });
  } catch (error) {
    log.status = 'failed';
    log.error = (error as Error).message;
    await log.save();
    logger.error({ phone, error }, 'Failed to send message');
    io?.emit('message_status', { id: log._id, phone, status: 'failed' });
    throw error;
  }
}
