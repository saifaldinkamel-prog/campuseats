import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { MenuController } from './menu.controller.js';
import { MenuService } from './menu.service.js';

@Module({
  controllers: [MenuController],
  providers: [DatabaseService, MenuService],
})
export class MenuModule {}
