import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

// Role 3: forwards /coupons routes to coupons-service (port 4031).
type AuthRequest = { user: { sub: number; name: string } };

@Controller('coupons')
export class CouponsController {
  constructor(private readonly gateway: GatewayService) {}

  // Public: the offers page shows these without login.
  @Get('active')
  getActive() { return this.gateway.forward('coupons', 'GET', '/active'); }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('coupons', 'POST', '', body, { userId: req.user.sub });
  }
}
