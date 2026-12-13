import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard, type AuthRequest } from './jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly gateway: GatewayService) {}

  // Public: no token needed to register or log in.
  @Post('register')
  register(@Body() body: unknown) { return this.gateway.forward('auth', 'POST', '/register', body); }

  @Post('login')
  login(@Body() body: unknown) { return this.gateway.forward('auth', 'POST', '/login', body); }

  // Login needed: auth-service reads the user from x-user-id.
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: AuthRequest) { return this.gateway.forward('auth', 'GET', '/me', undefined, { userId: req.user.sub }); }
}
