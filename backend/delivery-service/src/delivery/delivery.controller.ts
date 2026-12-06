import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreateDeliveryDto } from './dto/create-delivery.dto.js';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto.js';
import { DeliveryService } from './delivery.service.js';

@Controller('delivery')
@UseGuards(ApiKeyGuard)
export class DeliveryController {
  constructor(private readonly delivery: DeliveryService) {}

  @Get('drivers')
  getDrivers() { return this.delivery.getDrivers(); }
  @Post()
  create(@Body() dto: CreateDeliveryDto) { return this.delivery.create(dto); }
  @Get('order/:orderId')
  getByOrder(@Param('orderId', ParseIntPipe) orderId: number) { return this.delivery.getByOrder(orderId); }
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDeliveryStatusDto) {
    return this.delivery.updateStatus(id, dto);
  }
}
