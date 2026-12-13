import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Collection, Db, Document, MongoClient } from 'mongodb';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private client?: MongoClient;
  private database?: Db;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const uri = this.config.get<string>('MONGODB_URI');
    const dbName = this.config.get<string>('MONGODB_DB_NAME');

    if (!uri || !dbName || uri.includes('<db_password>')) {
      throw new Error('Set MONGODB_URI (with real credentials) and MONGODB_DB_NAME in this service .env');
    }

    // Each NestJS application creates its OWN connection to the chosen Atlas database.
    this.client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    try {
      await this.client.connect();
      this.database = this.client.db(dbName);
      await this.database.command({ ping: 1 });

      await this.collection('order_events').createIndex({ orderId: 1, id: 1 });
      // Sample data for the lab's first run.
      if (await this.collection('orders').countDocuments() === 0) {
        const items = [{ itemId: 2, name: 'Cheese Burger', price: 120, quantity: 1 }];
        const time = new Date();
        await this.collection('orders').insertOne({
          id: 1, userId: 1, restaurantId: 1, items, total: 120, status: 'placed',
          address: 'Campus gate', createdAt: time,
        });
        await this.collection('order_events').insertOne({ id: 1, orderId: 1, status: 'placed', time });
      }
      for (const name of ['orders', 'order_events']) {
        const items = this.collection(name);
        await items.createIndex({ id: 1 }, { unique: true });
        const last = await items.findOne({}, { sort: { id: -1 } });
        await this.collection<{ _id: string; value: number }>('counters').updateOne(
          { _id: name }, { $max: { value: last?.id ?? 0 } }, { upsert: true },
        );
      }
      console.log(`Connected to MongoDB Atlas database: ${dbName}`);
    } catch (error) {
      await this.client.close();
      throw error;
    }
  }

  collection<T extends Document = Document>(name: string): Collection<T> {
    if (!this.database) throw new Error('MongoDB connection is not ready');
    return this.database.collection<T>(name);
  }

  async nextId(name: string): Promise<number> {
    const counter = await this.collection<{ _id: string; value: number }>('counters')
      .findOneAndUpdate(
        { _id: name },
        { $inc: { value: 1 } },
        { upsert: true, returnDocument: 'after' },
      );
    if (!counter) throw new Error('Could not generate ID');
    return counter.value;
  }

  async onModuleDestroy() {
    await this.client?.close();
  }
}
