import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { sendMessage } from '../services/messageService';

const sendMessageSchema = z.object({
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number must be at most 15 digits')
    .regex(/^\d+$/, 'Phone number must contain only digits'),
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(4096, 'Message must be at most 4096 characters'),
});

export async function sendMessageHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { phone, message } = sendMessageSchema.parse(req.body);
    await sendMessage(phone, message);

    res.status(200).json({
      success: true,
      message: 'Message sent successfully',
    });
  } catch (error) {
    next(error);
  }
}
