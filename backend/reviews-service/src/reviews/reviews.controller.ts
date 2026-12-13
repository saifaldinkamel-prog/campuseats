import { Body, Controller, Get, Headers, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { ReviewsService } from './reviews.service.js';

// Every route needs x-api-key. ParseIntPipe turns ids into numbers (or 400).
@UseGuards(ApiKeyGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  // GET /reviews?restaurantId=1
  @Get()
  getAll(@Query('restaurantId', new ParseIntPipe({ optional: true })) restaurantId?: number) {
    return this.reviews.getAll(restaurantId);
  }

  @Get('summary/:restaurantId')
  getSummary(@Param('restaurantId', ParseIntPipe) restaurantId: number) { return this.reviews.getSummary(restaurantId); }

  // The gateway sends the logged-in user in x-user-id.
  @Post()
  create(@Body() dto: CreateReviewDto, @Headers('x-user-id') userId?: string) {
    return this.reviews.create(dto, Number(userId));
  }
}
