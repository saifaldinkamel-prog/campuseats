import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { ReviewsController } from './reviews.controller.js';
import { ReviewsService } from './reviews.service.js';

@Module({
  controllers: [ReviewsController],
  providers: [DatabaseService, ReviewsService],
})
export class ReviewsModule {}
