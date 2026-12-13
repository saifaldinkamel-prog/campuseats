import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { UpdateAvailabilityDto } from './dto/update-availability.dto.js';
import { UpdateOpenDto } from './dto/update-open.dto.js';
import { MenuService } from './menu.service.js';

// Every route needs x-api-key. ParseIntPipe turns :id into a number (or 400).
@UseGuards(ApiKeyGuard)
@Controller('menu')
export class MenuController {
  constructor(private readonly menu: MenuService) {}

  @Get('restaurants')
  getRestaurants() { return this.menu.getRestaurants(); }

  @Get('restaurants/:id')
  getRestaurant(@Param('id', ParseIntPipe) id: number) { return this.menu.getRestaurantWithItems(id); }

  // Short polling: the live menu page calls this every 5 seconds.
  @Get('restaurants/:id/availability')
  getAvailability(@Param('id', ParseIntPipe) id: number) { return this.menu.getAvailability(id); }

  @Patch('restaurants/:id/open')
  updateOpen(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOpenDto) { return this.menu.updateOpen(id, dto); }

  @Get('cuisines')
  getCuisines() { return this.menu.getCuisines(); }

  @Get('cuisines/:slug')
  getByCuisine(@Param('slug') slug: string) { return this.menu.getByCuisine(slug); }

  // Used by Role 2 (cart-service): keep the response exactly { id, restaurantId, name, price, available }.
  @Get('items/:id')
  getItem(@Param('id', ParseIntPipe) id: number) { return this.menu.getItem(id); }

  @Post('items')
  createItem(@Body() dto: CreateItemDto) { return this.menu.createItem(dto); }

  @Patch('items/:id/availability')
  updateAvailability(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAvailabilityDto) {
    return this.menu.updateAvailability(id, dto);
  }
}
