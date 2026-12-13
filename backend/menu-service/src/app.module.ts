import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller.js';
import { MenuModule } from './menu/menu.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), MenuModule],
  controllers: [HealthController],
})
export class AppModule {}
