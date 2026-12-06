import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { DeliveryController } from './delivery.controller.js';
import { DeliveryService } from './delivery.service.js';

@Module({
  controllers: [DeliveryController],
  providers: [DatabaseService, DeliveryService],
})
export class DeliveryModule {}
