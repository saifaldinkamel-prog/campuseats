import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CartController } from './cart.controller.js';
import { CartService } from './cart.service.js';


@Module({

  controllers: [CartController],
  providers: [DatabaseService, CartService, ApiKeyGuard],
})
export class CartModule {}
