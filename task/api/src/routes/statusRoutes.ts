import { Router } from 'express';
import { whatsappClient } from '../whatsapp/client';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    whatsapp: whatsappClient.isConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

export default router;
