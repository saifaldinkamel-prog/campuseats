import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller.js';
import { ReviewsModule } from './reviews/reviews.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ReviewsModule],
  controllers: [HealthController],
})
export class AppModule {}
