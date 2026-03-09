import { describe, it, expect } from 'vitest';
import { z } from 'zod';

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

describe('Message Validation', () => {
  it('should accept valid phone and message', () => {
    const result = sendMessageSchema.safeParse({
      phone: '8801712345678',
      message: 'Hello from API',
    });
    expect(result.success).toBe(true);
  });

  it('should reject phone number shorter than 10 digits', () => {
    const result = sendMessageSchema.safeParse({
      phone: '12345',
      message: 'Hello',
    });
    expect(result.success).toBe(false);
  });

  it('should reject phone number longer than 15 digits', () => {
    const result = sendMessageSchema.safeParse({
      phone: '1234567890123456',
      message: 'Hello',
    });
    expect(result.success).toBe(false);
  });

  it('should reject phone number with non-digit characters', () => {
    const result = sendMessageSchema.safeParse({
      phone: '+8801712345678',
      message: 'Hello',
    });
    expect(result.success).toBe(false);
  });

  it('should reject empty message', () => {
    const result = sendMessageSchema.safeParse({
      phone: '8801712345678',
      message: '',
    });
    expect(result.success).toBe(false);
  });

  it('should reject message exceeding 4096 characters', () => {
    const result = sendMessageSchema.safeParse({
      phone: '8801712345678',
      message: 'a'.repeat(4097),
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing phone field', () => {
    const result = sendMessageSchema.safeParse({
      message: 'Hello',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing message field', () => {
    const result = sendMessageSchema.safeParse({
      phone: '8801712345678',
    });
    expect(result.success).toBe(false);
  });
});
