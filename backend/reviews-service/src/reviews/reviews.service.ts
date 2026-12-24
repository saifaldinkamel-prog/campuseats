import {
  ForbiddenException, Injectable, ServiceUnavailableException, UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

type Review = { id: number; restaurantId: number; userId: number; rating: number; comment: string; createdAt: string };
type Order = { id: number; restaurantId: number; status: string };

// Hide MongoDB's _id so the JSON matches the team contract.
const hideId = { projection: { _id: 0 } };

@Injectable()
export class ReviewsService {
  constructor(private readonly db: DatabaseService, private readonly config: ConfigService) {}

  async getAll(restaurantId?: number) {
    const filter = restaurantId === undefined ? {} : { restaurantId };
    return this.db.collection<Review>('reviews').find(filter, hideId).sort({ id: -1 }).toArray(); // newest first
  }

  async getSummary(restaurantId: number) {
    const reviews = await this.getAll(restaurantId);
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    // One decimal, e.g. 4.3. No reviews yet -> average 0.
    const average = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0;
    return { restaurantId, average, count: reviews.length };
  }

  async create(dto: CreateReviewDto, userId: number) {
    if (!Number.isInteger(userId) || userId < 1) throw new UnauthorizedException('Missing x-user-id');

    // Integration with orders-service: only users with a delivered order from this restaurant can review.
    const orders = await this.getDeliveredOrders(userId);
    if (!orders.some((o) => o.restaurantId === dto.restaurantId)) {
      throw new ForbiddenException('You can only review restaurants you ordered from');
    }

    const review: Review = {
      id: await this.db.nextId('reviews'),
      restaurantId: dto.restaurantId, userId, rating: dto.rating,
      comment: dto.comment.trim(), createdAt: new Date().toISOString(),
    };
    await this.db.collection<Review>('reviews').insertOne(review);
    return this.db.collection<Review>('reviews').findOne({ id: review.id }, hideId);
  }

  // Plain HTTP fetch to orders-service, with x-api-key like the gateway.
  private async getDeliveredOrders(userId: number): Promise<Order[]> {
    const baseUrl = (this.config.get<string>('ORDERS_SERVICE_URL') || '').replace(/\/$/, '');
    try {
      const response = await fetch(`${baseUrl}/orders?userId=${userId}&status=delivered`, {
        headers: { 'x-api-key': this.config.get<string>('INTERNAL_API_KEY') || '' },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error(`orders-service answered ${response.status}`);
      return await response.json() as Order[];
    } catch {
      throw new ServiceUnavailableException('orders service is unavailable');
    }
  }
}
