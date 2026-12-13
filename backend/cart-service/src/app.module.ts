import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller.js';
import { CartModule } from './cart/cart.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), CartModule],
  controllers: [HealthController],
})
export class AppModule {}
