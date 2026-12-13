import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { UpdateAvailabilityDto } from './dto/update-availability.dto.js';
import { UpdateOpenDto } from './dto/update-open.dto.js';

type Restaurant = { id: number; name: string; cuisine: string; isOpen: boolean; imageUrl: string };
type Item = { id: number; restaurantId: number; name: string; price: number; available: boolean };

// Hide MongoDB's _id so the JSON matches the team contract.
const hideId = { projection: { _id: 0 } };

@Injectable()
export class MenuService {
  constructor(private readonly db: DatabaseService) {}

  async getRestaurants() {
    return this.db.collection<Restaurant>('restaurants').find({}, hideId).sort({ id: 1 }).toArray();
  }

  async getRestaurant(id: number) {
    const restaurant = await this.db.collection<Restaurant>('restaurants').findOne({ id }, hideId);
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async getRestaurantWithItems(id: number) {
    const restaurant = await this.getRestaurant(id);
    const items = await this.db.collection<Item>('items').find({ restaurantId: id }, hideId).sort({ id: 1 }).toArray();
    return { ...restaurant, items };
  }

  async getCuisines() {
    // One entry per cuisine, in restaurant order: ["burgers", "pizza", "drinks"].
    const restaurants = await this.getRestaurants();
    return [...new Set(restaurants.map((r) => r.cuisine))];
  }

  async getByCuisine(slug: string) {
    return this.db.collection<Restaurant>('restaurants').find({ cuisine: slug.toLowerCase() }, hideId)
      .sort({ id: 1 }).toArray();
  }

  async getItem(id: number) {
    const item = await this.db.collection<Item>('items').findOne({ id }, hideId);
    if (!item) throw new NotFoundException('Item not found');
    return item;
  }

  async createItem(dto: CreateItemDto) {
    await this.getRestaurant(dto.restaurantId); // 404 if the restaurant does not exist
    const item: Item = {
      id: await this.db.nextId('items'),
      restaurantId: dto.restaurantId, name: dto.name.trim(), price: dto.price, available: true,
    };
    await this.db.collection<Item>('items').insertOne(item);
    return this.getItem(item.id);
  }

  async updateAvailability(id: number, dto: UpdateAvailabilityDto) {
    await this.getItem(id);
    await this.db.collection<Item>('items').updateOne({ id }, { $set: { available: dto.available } });
    return this.getItem(id);
  }

  async updateOpen(id: number, dto: UpdateOpenDto) {
    await this.getRestaurant(id);
    await this.db.collection<Restaurant>('restaurants').updateOne({ id }, { $set: { isOpen: dto.isOpen } });
    return this.getRestaurant(id);
  }

  // Short polling: small answer, so it is cheap to call every 5 seconds.
  async getAvailability(id: number) {
    const restaurant = await this.getRestaurant(id);
    const soldOut = await this.db.collection<Item>('items')
      .find({ restaurantId: id, available: false }, { projection: { _id: 0, id: 1 } }).sort({ id: 1 }).toArray();
    return { isOpen: restaurant.isOpen, soldOut: soldOut.map((i) => i.id), updatedAt: new Date().toISOString() };
  }
}
