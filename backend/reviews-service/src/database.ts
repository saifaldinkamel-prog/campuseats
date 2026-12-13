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

      // Seed data: a few sample reviews.
      const reviews = this.collection('reviews');
      await reviews.createIndex({ id: 1 }, { unique: true });
      if (await reviews.countDocuments() === 0) {
        await reviews.insertMany([
          { id: 1, restaurantId: 1, userId: 3, rating: 5, comment: 'Best cheese burger on campus', createdAt: '2026-12-01T13:00:00.000Z' },
          { id: 2, restaurantId: 1, userId: 4, rating: 4, comment: 'Good, but the fries were cold', createdAt: '2026-12-02T14:30:00.000Z' },
          { id: 3, restaurantId: 2, userId: 3, rating: 4, comment: 'Nice pizza, fast delivery', createdAt: '2026-12-03T12:15:00.000Z' },
        ]);
      }
      // Keep small numeric IDs: start the counter after the last seeded id.
      const last = await reviews.findOne({}, { sort: { id: -1 } });
      await this.collection<{ _id: string; value: number }>('counters').updateOne(
        { _id: 'reviews' },
        { $max: { value: typeof last?.id === 'number' ? last.id : 0 } },
        { upsert: true },
      );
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
