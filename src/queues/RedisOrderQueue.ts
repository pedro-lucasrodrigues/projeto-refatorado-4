import { injectable } from 'inversify';
import { createClient, RedisClientType } from 'redis';
import { Order } from '../domain/Order';
import { IOrderQueue } from './IOrderQueue';

const QUEUE_NAME = 'orders:email';

@injectable()
export class RedisOrderQueue implements IOrderQueue {
  private client: RedisClientType;
  private connection: Promise<void>;

  constructor() {
    this.client = createClient({
      url: process.env.REDIS_URL || 'redis://redis:6379',
    });

    this.client.on('error', (error) =>
      console.error('[redis] erro:', error)
    );

    this.connection = this.client.connect().then(() => undefined);
  }

  async publish(order: Order): Promise<void> {
    await this.connection;

    await this.client.lPush(
      QUEUE_NAME,
      JSON.stringify(order)
    );
  }

  async consume(): Promise<Order> {
    await this.connection;

    const result = await this.client.brPop(QUEUE_NAME, 0);

    if (!result) {
      throw new Error('Redis retornou uma resposta vazia');
    }

    return JSON.parse(result.element) as Order;
  }
}
