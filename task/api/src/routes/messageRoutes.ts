import { Router } from 'express';
import { sendMessageHandler } from '../controllers/messageController';

const router = Router();

router.post('/send', sendMessageHandler);

export default router;
