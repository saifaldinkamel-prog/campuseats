import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { OrdersStreamController } from './orders-stream.controller.js';

@Module({

  controllers: [OrdersController, OrdersStreamController],
  providers: [DatabaseService, OrdersService, ApiKeyGuard],
})
export class OrdersModule {}
