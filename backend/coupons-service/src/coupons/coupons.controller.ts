import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreateCouponDto } from './dto/create-coupon.dto.js';
import { RedeemCouponDto } from './dto/redeem-coupon.dto.js';
import { ValidateCouponDto } from './dto/validate-coupon.dto.js';
import { CouponsService } from './coupons.service.js';

@Controller('coupons')
@UseGuards(ApiKeyGuard)
export class CouponsController {
  constructor(private readonly coupons: CouponsService) {}

  @Get('active')
  getActive() { return this.coupons.getActive(); }
  @Post()
  create(@Body() dto: CreateCouponDto) { return this.coupons.create(dto); }
  @Post('validate')
  @HttpCode(200) // only a check, nothing is created
  validate(@Body() dto: ValidateCouponDto) { return this.coupons.validate(dto); }
  @Post('redeem')
  redeem(@Body() dto: RedeemCouponDto) { return this.coupons.redeem(dto); }
}
