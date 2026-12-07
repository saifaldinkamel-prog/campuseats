import { Body, Controller, Get, Headers, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { PaymentsService } from './payments.service.js';

// Called only by the API Gateway. The logged-in user comes in the x-user-id header.
@Controller('payments')
@UseGuards(ApiKeyGuard)
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get('preview/:orderId')
  preview(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Query('coupon') coupon: string | undefined,
    @Headers('x-user-id') userId: string,
  ) {
    return this.payments.preview(orderId, coupon, Number(userId));
  }
  @Post()
  create(@Headers('x-user-id') userId: string, @Body() dto: CreatePaymentDto) {
    return this.payments.create(Number(userId), dto);
  }
  @Get()
  getByUser(@Query('userId', ParseIntPipe) userId: number) { return this.payments.getByUser(userId); }
  @Get('methods') // must stay above ':id'
  getMethods() { return this.payments.getMethods(); }
  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number) { return this.payments.getOne(id); }
}
