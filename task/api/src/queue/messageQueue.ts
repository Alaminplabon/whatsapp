import { logger } from '../utils/logger';

interface QueueItem<T> {
  data: T;
  resolve: (value: void) => void;
  reject: (error: Error) => void;
}

export class MessageQueue {
  private queue: QueueItem<{ phone: string; message: string }>[] = [];
  private processing = false;
  private concurrency: number;
  private activeCount = 0;

  constructor(
    private processor: (phone: string, message: string) => Promise<void>,
    concurrency = 5
  ) {
    this.concurrency = concurrency;
  }

  async add(phone: string, message: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.queue.push({ data: { phone, message }, resolve, reject });
      this.process();
    });
  }

  private async process(): Promise<void> {
    if (this.activeCount >= this.concurrency || this.queue.length === 0) return;

    const item = this.queue.shift();
    if (!item) return;

    this.activeCount++;

    try {
      await this.processor(item.data.phone, item.data.message);
      item.resolve();
    } catch (error) {
      item.reject(error as Error);
    } finally {
      this.activeCount--;
      this.process();
    }
  }

  get pendingCount(): number {
    return this.queue.length;
  }

  get activeJobCount(): number {
    return this.activeCount;
  }
}
