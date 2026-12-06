import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller.js';
import { SupportModule } from './support/support.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), SupportModule],
  controllers: [HealthController],
})
export class AppModule {}
