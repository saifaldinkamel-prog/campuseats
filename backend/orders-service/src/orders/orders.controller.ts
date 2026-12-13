import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
@UseGuards(ApiKeyGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post('')
  create(@Body() body: CreateOrderDto) {
    return this.orders.create(body);
  }

  @Get('')
  list(@Query('userId') userId?: string, @Query('status') status?: string) {
    return this.orders.list(userId, status);
  }

  @Get('popular')
  popular() {
    return this.orders.popular();
  }

  @Get('meta/statuses')
  statuses() {
    return this.orders.statuses();
  }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.orders.get(id);
  }

  @Patch(':id/status')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateStatusDto) {
    return this.orders.update(id, body);
  }
}
