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

    this.client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    try {
      await this.client.connect();
      this.database = this.client.db(dbName);
      await this.database.command({ ping: 1 });

      const drivers = this.collection('drivers');
      await drivers.createIndex({ id: 1 }, { unique: true });
      if (await drivers.countDocuments() === 0) {
        await drivers.insertMany([
          { id: 1, name: 'Ahmed Ali', phone: '01000000001', rating: 4.8, available: true },
          { id: 2, name: 'Mona Hassan', phone: '01000000002', rating: 4.6, available: true },
          { id: 3, name: 'Omar Khaled', phone: '01000000003', rating: 4.5, available: true },
          { id: 4, name: 'Sara Mahmoud', phone: '01000000004', rating: 4.9, available: true },
        ]);
      }
      await this.collection('deliveries').createIndex({ id: 1 }, { unique: true });
      await this.syncCounter('drivers');
      await this.syncCounter('deliveries');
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
