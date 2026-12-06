import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { SupportController } from './support.controller.js';
import { SupportService } from './support.service.js';

@Module({
  controllers: [SupportController],
  providers: [DatabaseService, SupportService],
})
export class SupportModule {}
