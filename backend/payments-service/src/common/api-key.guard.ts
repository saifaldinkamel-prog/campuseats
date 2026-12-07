import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

// Guard: only the gateway and teammate services know INTERNAL_API_KEY.
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const key = this.config.get<string>('INTERNAL_API_KEY');
    if (!key || request.headers['x-api-key'] !== key) throw new UnauthorizedException('Invalid API key');
    return true;
  }
}
