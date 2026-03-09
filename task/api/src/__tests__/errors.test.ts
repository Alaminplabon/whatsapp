import { describe, it, expect } from 'vitest';
import { AppError, ValidationError, NotFoundError, ServiceUnavailableError } from '../utils/errors';

describe('Error Classes', () => {
  it('AppError should have correct statusCode and message', () => {
    const err = new AppError(400, 'Bad request');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Bad request');
    expect(err.isOperational).toBe(true);
  });

  it('ValidationError should be 400', () => {
    const err = new ValidationError('Invalid input');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Invalid input');
  });

  it('NotFoundError should be 404', () => {
    const err = new NotFoundError('Not found');
    expect(err.statusCode).toBe(404);
  });

  it('ServiceUnavailableError should be 503', () => {
    const err = new ServiceUnavailableError();
    expect(err.statusCode).toBe(503);
    expect(err.message).toBe('WhatsApp service is not connected');
  });
});
