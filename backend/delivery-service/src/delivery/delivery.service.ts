import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database.js';
import { CreateDeliveryDto } from './dto/create-delivery.dto.js';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto.js';

type Driver = { id: number; name: string; phone: string; rating: number; available: boolean };
type Delivery = {
  id: number; orderId: number; driverId: number; driverName: string;
  status: string; address: string; updatedAt: string;
};
type Order = { id: number; status: string; address: string };

const NEXT_STATUS: Record<string, string> = { assigned: 'picked_up', picked_up: 'delivered' };

@Injectable()
export class DeliveryService {
  constructor(private readonly db: DatabaseService, private readonly config: ConfigService) {}

  async getDrivers() {
    return this.db.collection<Driver>('drivers').find({}, { projection: { _id: 0 } })
      .sort({ id: 1 }).toArray();
  }

  async getByOrder(orderId: number) {
    const delivery = await this.db.collection<Delivery>('deliveries')
      .findOne({ orderId }, { projection: { _id: 0 } });
    if (!delivery) throw new NotFoundException('Delivery not found');
    return delivery;
  }

  async create(dto: CreateDeliveryDto) {
    const order = await this.callOrders('GET', `/orders/${dto.orderId}`) as Order;
    if (order.status !== 'paid' && order.status !== 'preparing') {
      throw new BadRequestException('Order must be paid before delivery');
    }
    const deliveries = this.db.collection<Delivery>('deliveries');
    if (await deliveries.findOne({ orderId: dto.orderId })) {
      throw new BadRequestException('This order already has a delivery');
    }

    const driver = await this.db.collection<Driver>('drivers').findOneAndUpdate(
      { available: true },
      { $set: { available: false } },
      { sort: { id: 1 }, returnDocument: 'after' },
    );
    if (!driver) throw new BadRequestException('No driver is available');

    const delivery: Delivery = {
      id: await this.db.nextId('deliveries'),
      orderId: dto.orderId, driverId: driver.id, driverName: driver.name,
      status: 'assigned', address: order.address, updatedAt: new Date().toISOString(),
    };
    await deliveries.insertOne(delivery);
    return this.getByOrder(dto.orderId);
  }

  async updateStatus(id: number, dto: UpdateDeliveryStatusDto) {
    const deliveries = this.db.collection<Delivery>('deliveries');
    const delivery = await deliveries.findOne({ id });
    if (!delivery) throw new NotFoundException('Delivery not found');
    if (NEXT_STATUS[delivery.status] !== dto.status) {
      throw new BadRequestException(`Delivery is ${delivery.status}, it cannot become ${dto.status}`);
    }

    const orderStatus = dto.status === 'picked_up' ? 'out_for_delivery' : 'delivered';
    await this.callOrders('PATCH', `/orders/${delivery.orderId}/status`, { status: orderStatus });
    await deliveries.updateOne({ id }, { $set: { status: dto.status, updatedAt: new Date().toISOString() } });
    if (dto.status === 'delivered') {
      await this.db.collection<Driver>('drivers').updateOne({ id: delivery.driverId }, { $set: { available: true } });
    }
    return this.getByOrder(delivery.orderId);
  }

  private async callOrders(method: string, path: string, body?: unknown): Promise<unknown> {
    const baseUrl = this.config.get<string>('ORDERS_SERVICE_URL');
    if (!baseUrl) throw new ServiceUnavailableException('Orders service is not configured');
    let response: Response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'x-api-key': this.config.get<string>('INTERNAL_API_KEY') || '' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException('Orders service is unavailable');
    }
    if (response.status === 404) throw new BadRequestException('Order does not exist');
    if (!response.ok) throw new ServiceUnavailableException('Orders service returned an error');
    try { return await response.json(); }
    catch { throw new ServiceUnavailableException('Orders service returned invalid JSON'); }
  }
}
