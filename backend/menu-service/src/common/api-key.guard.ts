import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

// Only the gateway (and teammate services) know INTERNAL_API_KEY.
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const expected = this.config.get<string>('INTERNAL_API_KEY');
    if (!expected || req.headers['x-api-key'] !== expected) {
      throw new UnauthorizedException('Invalid API key');
    }
    return true;
  }
}
