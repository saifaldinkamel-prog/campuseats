import { CanActivate, ExecutionContext, Injectable, RawBodyRequest, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import type { Request } from 'express';
import { PaymentsService } from '../payments/payments.service.js';

// Guard for the webhook: only the payment provider knows WEBHOOK_SECRET.
// signature = HMAC-SHA256(raw body, WEBHOOK_SECRET) as hex, sent in the x-signature header.
@Injectable()
export class WebhookSignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService, private readonly payments: PaymentsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RawBodyRequest<Request>>();
    const signature = request.headers['x-signature'];
    const secret = this.config.get<string>('WEBHOOK_SECRET') || '';
    const expected = createHmac('sha256', secret).update(request.rawBody ?? '').digest('hex');
    const ok = typeof signature === 'string' && signature.length === expected.length &&
      timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

    if (!secret || !ok) {
      // Every call is logged, also the rejected ones (valid: false).
      await this.payments.logWebhook(request.body?.event, request.body?.paymentId, false);
      throw new UnauthorizedException('Invalid webhook signature');
    }
    return true;
  }
}
