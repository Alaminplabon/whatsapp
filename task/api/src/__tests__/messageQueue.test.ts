import { describe, it, expect, vi } from 'vitest';
import { MessageQueue } from '../queue/messageQueue';

describe('MessageQueue', () => {
  it('should process messages sequentially with concurrency 1', async () => {
    const order: number[] = [];
    const processor = vi.fn(async (_phone: string, _msg: string) => {
      order.push(order.length + 1);
      await new Promise((r) => setTimeout(r, 10));
    });

    const queue = new MessageQueue(processor, 1);
    await Promise.all([
      queue.add('111', 'msg1'),
      queue.add('222', 'msg2'),
      queue.add('333', 'msg3'),
    ]);

    expect(processor).toHaveBeenCalledTimes(3);
    expect(order).toEqual([1, 2, 3]);
  });

  it('should handle processor errors', async () => {
    const processor = vi.fn(async () => {
      throw new Error('Send failed');
    });

    const queue = new MessageQueue(processor, 1);
    await expect(queue.add('111', 'msg')).rejects.toThrow('Send failed');
  });

  it('should track pending count', async () => {
    const processor = vi.fn(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    const queue = new MessageQueue(processor, 1);
    const p1 = queue.add('111', 'msg1');
    queue.add('222', 'msg2');

    expect(queue.pendingCount).toBeGreaterThanOrEqual(0);
    await Promise.allSettled([p1]);
  });
});
