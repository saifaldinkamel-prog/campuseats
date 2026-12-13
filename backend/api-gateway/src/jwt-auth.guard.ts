import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

// The logged-in user, taken from the token payload { sub: id, name }.
export type AuthRequest = Request & { user: { sub: number; name: string } };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    // Expected header: Authorization: Bearer <token>
    const [type, token] = (req.headers.authorization || '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Missing token');

    try {
      const payload = await this.jwt.verifyAsync<{ sub: number; name: string }>(token);
      req.user = { sub: payload.sub, name: payload.name };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    return true;
  }
}
