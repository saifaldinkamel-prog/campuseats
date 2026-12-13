import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard, type AuthRequest } from './jwt-auth.guard.js';

// Role 1: reading reviews is public, writing one needs a login.
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly gateway: GatewayService) {}

  // The gateway does not keep query strings by itself, so we add it back.
  @Get()
  getAll(@Query('restaurantId') restaurantId?: string) {
    const query = restaurantId ? `?restaurantId=${encodeURIComponent(restaurantId)}` : '';
    return this.gateway.forward('reviews', 'GET', query);
  }

  @Get('summary/:restaurantId')
  getSummary(@Param('restaurantId') restaurantId: string) {
    return this.gateway.forward('reviews', 'GET', `/summary/${encodeURIComponent(restaurantId)}`);
  }

  // The user id comes from the token, never from the body.
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('reviews', 'POST', '', body, { userId: req.user.sub });
  }
}
