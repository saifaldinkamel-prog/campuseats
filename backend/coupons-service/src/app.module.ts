import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller.js';
import { CouponsModule } from './coupons/coupons.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), CouponsModule],
  controllers: [HealthController],
})
export class AppModule {}
