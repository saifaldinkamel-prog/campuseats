import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard, type AuthRequest } from './jwt-auth.guard.js';

// Role 1: GET routes are public, POST / PATCH need a login.
@Controller('menu')
export class MenuController {
  constructor(private readonly gateway: GatewayService) {}

  @Get('restaurants')
  getRestaurants() { return this.gateway.forward('menu', 'GET', '/restaurants'); }

  @Get('restaurants/:id')
  getRestaurant(@Param('id') id: string) { return this.gateway.forward('menu', 'GET', `/restaurants/${encodeURIComponent(id)}`); }

  // Short polling: the live menu page calls this every 5 seconds.
  @Get('restaurants/:id/availability')
  getAvailability(@Param('id') id: string) { return this.gateway.forward('menu', 'GET', `/restaurants/${encodeURIComponent(id)}/availability`); }

  @Get('cuisines')
  getCuisines() { return this.gateway.forward('menu', 'GET', '/cuisines'); }

  @Get('cuisines/:slug')
  getCuisine(@Param('slug') slug: string) { return this.gateway.forward('menu', 'GET', `/cuisines/${encodeURIComponent(slug)}`); }

  @Get('items/:id')
  getItem(@Param('id') id: string) { return this.gateway.forward('menu', 'GET', `/items/${encodeURIComponent(id)}`); }

  @UseGuards(JwtAuthGuard)
  @Post('items')
  createItem(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('menu', 'POST', '/items', body, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Patch('items/:id/availability')
  updateAvailability(@Param('id') id: string, @Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('menu', 'PATCH', `/items/${encodeURIComponent(id)}/availability`, body, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Patch('restaurants/:id/open')
  updateOpen(@Param('id') id: string, @Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('menu', 'PATCH', `/restaurants/${encodeURIComponent(id)}/open`, body, { userId: req.user.sub });
  }
}
