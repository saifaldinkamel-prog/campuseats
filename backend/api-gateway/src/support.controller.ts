import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard, type AuthRequest } from './jwt-auth.guard.js';

// Role 4: the FAQ is public, tickets and chat need a login.
@Controller('support')
export class SupportController {
  constructor(private readonly gateway: GatewayService) {}

  @Get('faq')
  getFaq() {
    return this.gateway.forward('support', 'GET', '/faq');
  }

  // The user id comes from the token, never from the browser.
  @UseGuards(JwtAuthGuard)
  @Get('tickets/mine')
  mine(@Req() req: AuthRequest) {
    return this.gateway.forward('support', 'GET', `/tickets?userId=${req.user.sub}`, undefined, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Post('tickets')
  createTicket(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('support', 'POST', '/tickets', body, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Get('tickets/:id')
  getTicket(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.gateway.forward('support', 'GET', `/tickets/${id}`, undefined, { userId: req.user.sub });
  }

  @UseGuards(JwtAuthGuard)
  @Post('tickets/:id/messages')
  addMessage(@Param('id', ParseIntPipe) id: number, @Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('support', 'POST', `/tickets/${id}/messages`, body, { userId: req.user.sub });
  }

  // Long polling: the service holds the request open up to ~25 s, so wait 30 s here.
  @UseGuards(JwtAuthGuard)
  @Get('tickets/:id/messages/wait')
  waitForMessages(@Param('id', ParseIntPipe) id: number, @Query('after') after: string, @Req() req: AuthRequest) {
    const query = `?after=${encodeURIComponent(after || '0')}`;
    return this.gateway.forward('support', 'GET', `/tickets/${id}/messages/wait${query}`, undefined,
      { userId: req.user.sub, timeoutMs: 30000 });
  }
}
