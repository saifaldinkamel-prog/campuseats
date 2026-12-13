import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

type AuthRequest = { user: { sub: number; name: string } };

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly gateway: GatewayService) {}

  @Get()
  get(@Req() req: AuthRequest) {
    return this.gateway.forward('cart', 'GET', '', undefined, { userId: req.user.sub });
  }

  @Post('items')
  add(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('cart', 'POST', '/items', body, { userId: req.user.sub });
  }

  @Patch('items/:itemId')
  update(@Param('itemId', ParseIntPipe) id: number, @Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('cart', 'PATCH', '/items/' + id, body, { userId: req.user.sub });
  }

  @Delete('items/:itemId')
  remove(@Param('itemId', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.gateway.forward('cart', 'DELETE', '/items/' + id, undefined, { userId: req.user.sub });
  }

  @Post('checkout')
  checkout(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('cart', 'POST', '/checkout', body, { userId: req.user.sub });
  }
}


