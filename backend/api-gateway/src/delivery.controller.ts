import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard, type AuthRequest } from './jwt-auth.guard.js';

// Role 4: the drivers list is public, everything else needs a login.
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly gateway: GatewayService) {}

  @Get('drivers')
  getDrivers() {
    return this.gateway.forward('delivery', 'GET', '/drivers');
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('delivery', 'POST', '', body, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Get('order/:orderId')
  getByOrder(@Param('orderId', ParseIntPipe) orderId: number, @Req() req: AuthRequest) {
    return this.gateway.forward('delivery', 'GET', `/order/${orderId}`, undefined, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('delivery', 'PATCH', `/${id}/status`, body, { userId: req.user.sub });
  }
}
