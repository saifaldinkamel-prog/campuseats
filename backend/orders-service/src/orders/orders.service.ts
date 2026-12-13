import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { DatabaseService } from '../database.js';
import { Injectable, NotFoundException } from '@nestjs/common';

type Order = CreateOrderDto & { id: number; status: string; total: number; createdAt: Date };
type Event = { id: number; orderId: number; status: string; time: Date };

@Injectable()
export class OrdersService {
  constructor(private readonly db: DatabaseService) {}

  private async record(orderId: number, status: string) {
    const id = await this.db.nextId('order_events');
    await this.db.collection<Event>('order_events').insertOne({ id, orderId, status, time: new Date() });
  }

  async create(body: CreateOrderDto) {
    const id = await this.db.nextId('orders');
    const total = body.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = { ...body, id, total, status: 'placed', createdAt: new Date() };
    await this.db.collection<Order>('orders').insertOne({ ...order });
    await this.record(id, order.status);
    return order;
  }

  async get(id: number) {
    const order = await this.db.collection<Order>('orders').findOne({ id }, { projection: { _id: 0 } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  list(userId?: string, status?: string) {
    const filter: { userId?: number; status?: string } = {};
    if (userId) filter.userId = Number(userId);
    if (status) filter.status = status;
    return this.db.collection<Order>('orders').find(filter, { projection: { _id: 0 } }).sort({ id: -1 }).toArray();
  }

  async update(id: number, { status }: UpdateStatusDto) {
    const order = await this.db.collection<Order>('orders').findOneAndUpdate(
      { id }, { $set: { status } }, { returnDocument: 'after', projection: { _id: 0 } },
    );
    if (!order) throw new NotFoundException('Order not found');
    await this.record(id, status);
    return order;
  }

  popular() {
    // Count an item once per order.
    return this.db.collection('orders').aggregate([
      { $unwind: '$items' },
      { $group: { _id: { order: '$id', item: '$items.itemId' }, name: { $first: '$items.name' } } },
      { $group: { _id: '$_id.item', name: { $first: '$name' }, count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 5 },
      { $project: { _id: 0, itemId: '$_id', name: 1, count: 1 } },
    ]).toArray();
  }

  statuses() {
    return [
      { status: 'placed', label: 'Placed', description: 'Your order has been received.' },
      { status: 'paid', label: 'Paid', description: 'Payment was confirmed.' },
      { status: 'preparing', label: 'Preparing', description: 'The restaurant is making your meal.' },
      { status: 'out_for_delivery', label: 'Out for delivery', description: 'Your driver is on the way.' },
      { status: 'delivered', label: 'Delivered', description: 'Your meal has arrived.' },
      { status: 'cancelled', label: 'Cancelled', description: 'The order was cancelled.' },
    ];
  }

  async current(orderId: number) {
    const order = await this.get(orderId);
    const last = await this.db.collection<Event>('order_events').findOne({ orderId }, { sort: { id: -1 } });
    return last ?? { id: 0, status: order.status, time: order.createdAt };
  }

  events(orderId: number, after: number) {
    return this.db.collection<Event>('order_events').find({ orderId, id: { $gt: after } }).sort({ id: 1 }).toArray();
  }
}
