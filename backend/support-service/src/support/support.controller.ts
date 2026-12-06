import {
  Body, Controller, DefaultValuePipe, Get, Headers, Param, ParseIntPipe, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { SupportService } from './support.service.js';

@Controller('support')
@UseGuards(ApiKeyGuard)
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get('faq')
  getFaq() { return this.support.getFaq(); }
  @Post('tickets')
  createTicket(@Headers('x-user-id') userId: string, @Body() dto: CreateTicketDto) {
    return this.support.createTicket(Number(userId), dto);
  }
  @Get('tickets')
  getTickets(@Query('userId', ParseIntPipe) userId: number) { return this.support.getTickets(userId); }
  @Get('tickets/:id')
  getTicket(@Param('id', ParseIntPipe) id: number) { return this.support.getTicket(id); }
  @Post('tickets/:id/messages')
  addMessage(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateMessageDto) {
    return this.support.addMessage(id, dto);
  }
  @Get('tickets/:id/messages/wait')
  waitForMessages(
    @Param('id', ParseIntPipe) id: number,
    @Query('after', new DefaultValuePipe(0), ParseIntPipe) after: number,
  ) {
    return this.support.waitForMessages(id, after);
  }
}
