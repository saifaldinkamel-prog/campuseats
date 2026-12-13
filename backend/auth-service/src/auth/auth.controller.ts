import { Body, Controller, Get, Headers, Post, UseGuards } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
@UseGuards(ApiKeyGuard)
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.auth.register(body);
  }

  @Post('login')
  login(@Body() body: LoginDto) {
    return this.auth.login(body);
  }

  @Get('me')
  me(@Headers('x-user-id') user: string) {
    return this.auth.me(Number(user));
  }
}
