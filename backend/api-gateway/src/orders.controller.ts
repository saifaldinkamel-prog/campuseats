import { Controller, Get, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

type AuthRequest = { user: { sub: number; name: string } };

@Controller('orders')
export class OrdersController {
  constructor(private readonly gateway: GatewayService) {}

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  mine(@Req() req: AuthRequest) {
    return this.gateway.forward('orders', 'GET', '?userId=' + req.user.sub, undefined, { userId: req.user.sub });
  }

  @Get('popular')
  popular() {
    return this.gateway.forward('orders', 'GET', '/popular');
  }

  @Get('meta/statuses')
  statuses() {
    return this.gateway.forward('orders', 'GET', '/meta/statuses');
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  get(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.gateway.forward('orders', 'GET', '/' + id, undefined, { userId: req.user.sub });
  }
}


