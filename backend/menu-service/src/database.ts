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

      // Seed data: 3 restaurants (one per cuisine).
      const restaurants = this.collection('restaurants');
      await restaurants.createIndex({ id: 1 }, { unique: true });
      if (await restaurants.countDocuments() === 0) {
        await restaurants.insertMany([
          { id: 1, name: 'Burger Hub', cuisine: 'burgers', isOpen: true, imageUrl: 'https://placehold.co/600x400?text=Burger+Hub' },
          { id: 2, name: 'Pizza Corner', cuisine: 'pizza', isOpen: true, imageUrl: 'https://placehold.co/600x400?text=Pizza+Corner' },
          { id: 3, name: 'Campus Drinks', cuisine: 'drinks', isOpen: true, imageUrl: 'https://placehold.co/600x400?text=Campus+Drinks' },
        ]);
      }

      // Seed data: 3-4 items per restaurant. Price is in EGP.
      const items = this.collection('items');
      await items.createIndex({ id: 1 }, { unique: true });
      if (await items.countDocuments() === 0) {
        await items.insertMany([
          { id: 1, restaurantId: 1, name: 'Classic Burger', price: 100, available: true },
          { id: 2, restaurantId: 1, name: 'Cheese Burger', price: 120, available: true },
          { id: 3, restaurantId: 1, name: 'Chicken Burger', price: 110, available: true },
          { id: 4, restaurantId: 1, name: 'Fries', price: 40, available: true },
          { id: 5, restaurantId: 2, name: 'Margherita Pizza', price: 150, available: true },
          { id: 6, restaurantId: 2, name: 'Pepperoni Pizza', price: 180, available: true },
          { id: 7, restaurantId: 2, name: 'Veggie Pizza', price: 160, available: true },
          { id: 8, restaurantId: 3, name: 'Iced Latte', price: 70, available: true },
          { id: 9, restaurantId: 3, name: 'Orange Juice', price: 50, available: true },
          { id: 10, restaurantId: 3, name: 'Mango Smoothie', price: 65, available: true },
        ]);
      }

      // Keep small numeric IDs: start each counter after the last seeded id.
      for (const name of ['restaurants', 'items']) {
        const last = await this.collection(name).findOne({}, { sort: { id: -1 } });
        await this.collection<{ _id: string; value: number }>('counters').updateOne(
          { _id: name },
          { $max: { value: typeof last?.id === 'number' ? last.id : 0 } },
          { upsert: true },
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
