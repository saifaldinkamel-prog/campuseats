import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller.js';
import { DeliveryModule } from './delivery/delivery.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DeliveryModule],
  controllers: [HealthController],
})
export class AppModule {}
