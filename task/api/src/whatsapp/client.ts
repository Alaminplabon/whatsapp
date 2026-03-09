import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import QRCode from 'qrcode';
import { useMongoDBAuthState, clearSession } from './store';
import { logger } from '../utils/logger';
import type { Server as SocketIOServer } from 'socket.io';

type WASocket = ReturnType<typeof makeWASocket> extends Promise<infer T> ? T : ReturnType<typeof makeWASocket>;

class WhatsAppClient {
  private socket: WASocket | null = null;
  private io: SocketIOServer | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private _isConnected = false;

  get isConnected(): boolean {
    return this._isConnected;
  }

  setSocketIO(io: SocketIOServer): void {
    this.io = io;
  }

  async initialize(): Promise<void> {
    try {
      const { state, saveCreds } = await useMongoDBAuthState();
      const { version } = await fetchLatestBaileysVersion();

      logger.info({ version }, 'Using WA version');

      this.socket = makeWASocket({
        version,
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(state.keys, logger as any),
        },
        printQRInTerminal: true,
        logger: logger as any,
      });

      this.socket.ev.on('creds.update', saveCreds);

      this.socket.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
          logger.info('QR code received');
          try {
            const qrDataUrl = await QRCode.toDataURL(qr);
            this.io?.emit('qr', qrDataUrl);
            this.io?.emit('status', 'waiting_for_scan');
          } catch (err) {
            logger.error({ err }, 'Failed to generate QR data URL');
          }
        }

        if (connection === 'close') {
          this._isConnected = false;
          this.io?.emit('status', 'disconnected');

          const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
          const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

          logger.warn({ statusCode, shouldReconnect }, 'Connection closed');

          if (statusCode === DisconnectReason.loggedOut) {
            await clearSession();
            this.reconnectAttempts = 0;
            logger.info('Logged out — session cleared, awaiting new QR scan');
            await this.initialize();
          } else if (shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 30000);
            logger.info({ attempt: this.reconnectAttempts, delay }, 'Reconnecting...');
            this.io?.emit('status', 'reconnecting');
            setTimeout(() => this.initialize(), delay);
          } else {
            logger.error('Max reconnect attempts reached');
            this.io?.emit('status', 'failed');
          }
        }

        if (connection === 'open') {
          this._isConnected = true;
          this.reconnectAttempts = 0;
          logger.info('WhatsApp connected');
          this.io?.emit('status', 'connected');
        }
      });
    } catch (error) {
      logger.error({ error }, 'Failed to initialize WhatsApp client');
      throw error;
    }
  }

  async sendMessage(phone: string, message: string): Promise<void> {
    if (!this.socket || !this._isConnected) {
      throw new Error('WhatsApp is not connected');
    }

    const jid = this.formatJid(phone);
    await this.socket.sendMessage(jid, { text: message });
    logger.info({ phone, jid }, 'Message sent');
  }

  private formatJid(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    return `${cleaned}@s.whatsapp.net`;
  }

  async disconnect(): Promise<void> {
    if (this.socket) {
      this.socket.end(undefined);
      this.socket = null;
      this._isConnected = false;
    }
  }
}

export const whatsappClient = new WhatsAppClient();
