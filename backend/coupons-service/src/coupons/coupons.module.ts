import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { CouponsController } from './coupons.controller.js';
import { CouponsService } from './coupons.service.js';

@Module({
  controllers: [CouponsController],
  providers: [DatabaseService, CouponsService],
})
export class CouponsModule {}
