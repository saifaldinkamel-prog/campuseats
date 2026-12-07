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

    // This service opens its OWN connection to payments_db.
    this.client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    try {
      await this.client.connect();
      this.database = this.client.db(dbName);
      await this.database.command({ ping: 1 });

      const methods = this.collection('methods');
      await methods.createIndex({ id: 1 }, { unique: true });
      if (await methods.countDocuments() === 0) {
        await methods.insertMany([
          { id: 1, name: 'Card (test provider)', description: 'Pay online with a card through the test payment provider.' },
          { id: 2, name: 'Cash on delivery', description: 'Pay the driver in cash when your food arrives.' },
          { id: 3, name: 'Campus wallet', description: 'Pay from your student campus wallet balance.' },
        ]);
      }
      await this.collection('payments').createIndex({ id: 1 }, { unique: true });
      await this.collection('webhook_logs').createIndex({ id: 1 }, { unique: true });
      await this.syncCounter('methods');
      await this.syncCounter('payments');
      await this.syncCounter('webhook_logs');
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

  // Keep the counter at least as big as the largest id (after the sample rows).
  private async syncCounter(name: string) {
    const last = await this.collection(name).findOne({}, { sort: { id: -1 } });
    await this.collection<{ _id: string; value: number }>('counters').updateOne(
      { _id: name },
      { $max: { value: typeof last?.id === 'number' ? last.id : 0 } },
      { upsert: true },
    );
  }

  async onModuleDestroy() {
    await this.client?.close();
  }
}
