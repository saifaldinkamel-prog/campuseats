import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { CreateCouponDto } from './dto/create-coupon.dto.js';
import { RedeemCouponDto } from './dto/redeem-coupon.dto.js';
import { ValidateCouponDto } from './dto/validate-coupon.dto.js';

type Coupon = { id: number; code: string; percent: number; active: boolean; expiresAt: string };
type Redemption = { id: number; code: string; userId: number; orderId: number; time: string };

@Injectable()
export class CouponsService {
  constructor(private readonly db: DatabaseService) {}

  // Active and not expired. Dates are saved as ISO strings, so they compare as text.
  async getActive() {
    return this.db.collection<Coupon>('coupons')
      .find({ active: true, expiresAt: { $gt: new Date().toISOString() } }, { projection: { _id: 0 } })
      .sort({ id: 1 }).toArray();
  }

  async create(dto: CreateCouponDto) {
    const code = dto.code.trim().toUpperCase();
    const coupons = this.db.collection<Coupon>('coupons');
    if (await coupons.findOne({ code })) throw new BadRequestException('This coupon code already exists');
    const coupon: Coupon = {
      id: await this.db.nextId('coupons'),
      code, percent: dto.percent, active: true, expiresAt: new Date(dto.expiresAt).toISOString(),
    };
    await coupons.insertOne(coupon);
    return coupons.findOne({ id: coupon.id }, { projection: { _id: 0 } });
  }

  // Never throws for a bad code: it answers valid: false with a message.
  async validate(dto: ValidateCouponDto) {
    const coupon = await this.findByCode(dto.code);
    let message = 'Coupon applied';
    if (!coupon) message = 'Coupon not found';
    else if (!coupon.active) message = 'Coupon is not active';
    else if (coupon.expiresAt <= new Date().toISOString()) message = 'Coupon has expired';

    if (message !== 'Coupon applied' || !coupon) {
      return { valid: false, discount: 0, finalAmount: dto.amount, message };
    }
    const discount = Math.round(dto.amount * coupon.percent) / 100; // 2 decimals
    return { valid: true, discount, finalAmount: Math.round((dto.amount - discount) * 100) / 100, message };
  }

  // Called by payments-service after a payment succeeds.
  async redeem(dto: RedeemCouponDto) {
    const coupon = await this.findByCode(dto.code);
    if (!coupon) throw new BadRequestException('Coupon not found');
    const redemption: Redemption = {
      id: await this.db.nextId('redemptions'),
      code: coupon.code, userId: dto.userId, orderId: dto.orderId, time: new Date().toISOString(),
    };
    await this.db.collection<Redemption>('redemptions').insertOne(redemption);
    return this.db.collection<Redemption>('redemptions').findOne({ id: redemption.id }, { projection: { _id: 0 } });
  }

  private findByCode(code: string) {
    return this.db.collection<Coupon>('coupons')
      .findOne({ code: code.trim().toUpperCase() }, { projection: { _id: 0 } });
  }
}
