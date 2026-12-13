import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

// Role 3: forwards /payments routes to payments-service (port 4030).
// req.user is set by JwtAuthGuard from the token: { sub: id, name }.
type AuthRequest = { user: { sub: number; name: string } };

@Controller('payments')
export class PaymentsController {
  constructor(private readonly gateway: GatewayService) {}

  // Public: fixed information, no login.
  @Get('methods')
  getMethods() { return this.gateway.forward('payments', 'GET', '/methods'); }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  getMine(@Req() req: AuthRequest) {
    return this.gateway.forward('payments', 'GET', `?userId=${req.user.sub}`, undefined, { userId: req.user.sub });
  }

  // The gateway does not keep query strings by itself: add ?coupon= again.
  @Get('preview/:orderId')
  @UseGuards(JwtAuthGuard)
  preview(@Param('orderId') orderId: string, @Query('coupon') coupon: string | undefined, @Req() req: AuthRequest) {
    const query = coupon ? `?coupon=${encodeURIComponent(coupon)}` : '';
    return this.gateway.forward('payments', 'GET', `/preview/${encodeURIComponent(orderId)}${query}`, undefined, { userId: req.user.sub });
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('payments', 'POST', '', body, { userId: req.user.sub });
  }
}
