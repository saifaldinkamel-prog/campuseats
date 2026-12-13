import { AddItemDto } from './dto/add-item.dto.js';
import { UpdateQuantityDto } from './dto/update-quantity.dto.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { DatabaseService } from '../database.js';
import { BadRequestException, HttpException, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type Item = { itemId: number; name: string; price: number; quantity: number };
type Cart = { userId: number; restaurantId: number | null; items: Item[]; updatedAt: Date };

@Injectable()
export class CartService {
  constructor(private readonly db: DatabaseService, private readonly config: ConfigService) {}

  private async request(url: string, body?: object) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: body ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', 'x-api-key': this.config.getOrThrow('INTERNAL_API_KEY') },
        body: JSON.stringify(body), signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException();
    }
    const data = await response.json();
    if (!response.ok) throw new HttpException(data, response.status);
    return data;
  }

  async get(userId: number) {
    if (!Number.isInteger(userId) || userId < 1) throw new UnauthorizedException();
    const cart = await this.db.collection<Cart>('carts').findOne({ userId });
    const items = cart?.items ?? [];
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { userId, restaurantId: cart?.restaurantId ?? null, items, total };
  }

  private async save(userId: number, restaurantId: number | null, items: Item[]) {
    await this.db.collection<Cart>('carts').updateOne({ userId }, {
      $set: { restaurantId: items.length ? restaurantId : null, items, updatedAt: new Date() },
    }, { upsert: true });
    return this.get(userId);
  }

  async add(userId: number, { itemId, quantity }: AddItemDto) {
    const cart = await this.get(userId);
    // Only the menu supplies prices.
    const item = await this.request(this.config.getOrThrow('MENU_SERVICE_URL') + '/menu/items/' + itemId);
    if (!item.available) throw new BadRequestException('Item is sold out');
    if (cart.restaurantId !== null && cart.restaurantId !== item.restaurantId) {
      throw new BadRequestException('Choose items from one restaurant');
    }
    const old = cart.items.find(row => row.itemId === itemId);
    if (old) {
      old.quantity += quantity;
      old.price = item.price;
      old.name = item.name;
    } else {
      cart.items.push({ itemId, name: item.name, price: item.price, quantity });
    }
    return this.save(userId, item.restaurantId, cart.items);
  }

  async update(userId: number, itemId: number, body: UpdateQuantityDto) {
    const cart = await this.get(userId);
    const item = cart.items.find(row => row.itemId === itemId);
    if (!item) throw new NotFoundException('Item not in cart');
    item.quantity = body.quantity;
    return this.save(userId, cart.restaurantId, cart.items);
  }

  async remove(userId: number, itemId: number) {
    const cart = await this.get(userId);
    return this.save(userId, cart.restaurantId, cart.items.filter(item => item.itemId !== itemId));
  }

  async checkout(userId: number, { address }: CheckoutDto) {
    const { restaurantId, items } = await this.get(userId);
    if (!items.length) throw new BadRequestException('Cart is empty');
    const order = await this.request(this.config.getOrThrow('ORDERS_SERVICE_URL') + '/orders',
      { userId, restaurantId, items, address });
    await this.save(userId, null, []);
    return order;
  }
}
