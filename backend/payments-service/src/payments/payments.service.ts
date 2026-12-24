import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { WebhookEventDto } from './dto/webhook-event.dto.js';

type Payment = {
  id: number; orderId: number; userId: number; amount: number; discount: number; finalAmount: number;
  couponCode: string | null; status: 'pending' | 'succeeded' | 'failed'; createdAt: string;
};
type WebhookLog = { id: number; event: string | null; paymentId: number | null; valid: boolean; receivedAt: string };
type Method = { id: number; name: string; description: string };
type Order = { id: number; userId: number; total: number; status: string };
type CouponCheck = { valid: boolean; discount: number; finalAmount: number; message: string };

@Injectable()
export class PaymentsService {
  constructor(private readonly db: DatabaseService, private readonly config: ConfigService) {}

  // Price before paying: order total from orders-service, discount from coupons-service.
  async preview(orderId: number, couponCode: string | undefined, userId: number) {
    const order = await this.getOrderFor(orderId, userId);
    const price = await this.price(order.total, couponCode);
    return { orderId, total: order.total, discount: price.discount, finalAmount: price.finalAmount };
  }

  async create(userId: number, dto: CreatePaymentDto) {
    const order = await this.getOrderFor(dto.orderId, userId);
    if (order.status !== 'placed') {
      throw new BadRequestException(`Order is ${order.status}, only a placed order can be paid`);
    }
    const price = await this.price(order.total, dto.couponCode);
    const payment: Payment = {
      id: await this.db.nextId('payments'),
      orderId: order.id, userId, amount: order.total, discount: price.discount, finalAmount: price.finalAmount,
      couponCode: dto.couponCode ? dto.couponCode.trim().toUpperCase() : null,
      status: 'pending', createdAt: new Date().toISOString(),
    };
    await this.db.collection<Payment>('payments').insertOne(payment);
    return this.getOne(payment.id);
  }

  async getByUser(userId: number) {
    return this.db.collection<Payment>('payments').find({ userId }, { projection: { _id: 0 } })
      .sort({ id: -1 }).toArray();
  }

  async getOne(id: number) {
    const payment = await this.db.collection<Payment>('payments').findOne({ id }, { projection: { _id: 0 } });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async getMethods() {
    return this.db.collection<Method>('methods').find({}, { projection: { _id: 0 } }).sort({ id: 1 }).toArray();
  }

  // One row in webhook_logs for every webhook call (valid or not).
  async logWebhook(event: unknown, paymentId: unknown, valid: boolean) {
    const log: WebhookLog = {
      id: await this.db.nextId('webhook_logs'),
      event: typeof event === 'string' ? event : null,
      paymentId: Number.isInteger(paymentId) ? Number(paymentId) : null,
      valid, receivedAt: new Date().toISOString(),
    };
    await this.db.collection<WebhookLog>('webhook_logs').insertOne(log);
  }

  // Runs only after WebhookSignatureGuard said the signature is correct.
  async handleWebhook(dto: WebhookEventDto) {
    await this.logWebhook(dto.event, dto.paymentId, true);
    const payment = await this.getOne(dto.paymentId);
    // Providers may send the same event twice: handle each payment only once.
    if (payment.status !== 'pending') return { received: true };

    const payments = this.db.collection<Payment>('payments');
    if (dto.event === 'payment.failed') {
      await payments.updateOne({ id: payment.id }, { $set: { status: 'failed' } });
      return { received: true };
    }

    // If orders-service is down this throws 503 and the payment stays pending,
    // so the provider can send the webhook again later.
    await this.callService('ORDERS_SERVICE_URL', 'Order', 'PATCH',
      `/orders/${payment.orderId}/status`, { status: 'paid' });
    await payments.updateOne({ id: payment.id }, { $set: { status: 'succeeded' } });

    if (payment.couponCode) {
      try {
        await this.callService('COUPONS_SERVICE_URL', 'Coupon', 'POST', '/coupons/redeem',
          { code: payment.couponCode, userId: payment.userId, orderId: payment.orderId });
      } catch {
        // The order is already paid; a missing redemption row must not undo that.
        console.warn(`Could not redeem coupon ${payment.couponCode} for payment #${payment.id}`);
      }
    }
    return { received: true };
  }

  // Reads the order from orders-service and checks that it belongs to the logged-in user.
  private async getOrderFor(orderId: number, userId: number) {
    if (!Number.isInteger(userId) || userId < 1) throw new BadRequestException('Missing x-user-id header');
    const order = await this.callService('ORDERS_SERVICE_URL', 'Order', 'GET', `/orders/${orderId}`) as Order;
    if (order.userId !== userId) throw new ForbiddenException('This order belongs to another user');
    return order;
  }

  private async price(total: number, couponCode?: string) {
    if (!couponCode) return { discount: 0, finalAmount: total };
    const check = await this.callService('COUPONS_SERVICE_URL', 'Coupon', 'POST', '/coupons/validate',
      { code: couponCode, amount: total }) as CouponCheck;
    if (!check.valid) throw new BadRequestException(check.message);
    return { discount: check.discount, finalAmount: check.finalAmount };
  }

  // Plain HTTP fetch to a teammate service, always with x-api-key.
  private async callService(urlKey: string, label: string, method: string, path: string, body?: unknown): Promise<unknown> {
    const baseUrl = this.config.get<string>(urlKey);
    if (!baseUrl) throw new ServiceUnavailableException(`${label} service is not configured`);
    let response: Response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'x-api-key': this.config.get<string>('INTERNAL_API_KEY') || '' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException(`${label} service is unavailable`);
    }
    if (response.status === 404) throw new BadRequestException(`${label} does not exist`);
    if (!response.ok) throw new ServiceUnavailableException(`${label} service returned an error`);
    try { return await response.json(); }
    catch { throw new ServiceUnavailableException(`${label} service returned invalid JSON`); }
  }
}
