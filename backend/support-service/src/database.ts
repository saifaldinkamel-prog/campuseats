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

      const faq = this.collection('faq');
      await faq.createIndex({ id: 1 }, { unique: true });
      if (await faq.countDocuments() === 0) {
        await faq.insertMany([
          { id: 1, question: 'How long does delivery take?', answer: 'Most orders arrive in 20 to 40 minutes.' },
          { id: 2, question: 'Can I cancel my order?', answer: 'Yes, before the restaurant starts preparing it. Open a support ticket.' },
          { id: 3, question: 'Which payment methods are accepted?', answer: 'Card (test provider), cash on delivery and campus wallet.' },
          { id: 4, question: 'My order is late, what should I do?', answer: 'Check the tracking page, then open a support ticket with your order number.' },
          { id: 5, question: 'Where do you deliver?', answer: 'To all buildings and dorms on campus.' },
        ]);
      }
      await this.collection('tickets').createIndex({ id: 1 }, { unique: true });
      await this.collection('messages').createIndex({ id: 1 }, { unique: true });
      await this.syncCounter('faq');
      await this.syncCounter('tickets');
      await this.syncCounter('messages');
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
