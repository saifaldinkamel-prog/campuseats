import { Body, Controller, Delete, Get, Headers, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AddItemDto } from './dto/add-item.dto.js';
import { UpdateQuantityDto } from './dto/update-quantity.dto.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CartService } from './cart.service.js';

@Controller('cart')
@UseGuards(ApiKeyGuard)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get('')
  get(@Headers('x-user-id') user: string) {
    return this.cart.get(Number(user));
  }

  @Post('items')
  add(@Headers('x-user-id') user: string, @Body() body: AddItemDto) {
    return this.cart.add(Number(user), body);
  }

  @Patch('items/:itemId')
  update(@Headers('x-user-id') user: string, @Param('itemId', ParseIntPipe) itemId: number, @Body() body: UpdateQuantityDto) {
    return this.cart.update(Number(user), itemId, body);
  }

  @Delete('items/:itemId')
  remove(@Headers('x-user-id') user: string, @Param('itemId', ParseIntPipe) itemId: number) {
    return this.cart.remove(Number(user), itemId);
  }

  @Post('checkout')
  checkout(@Headers('x-user-id') user: string, @Body() body: CheckoutDto) {
    return this.cart.checkout(Number(user), body);
  }
}
