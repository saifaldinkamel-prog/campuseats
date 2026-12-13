import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext) {
    const key = this.config.get<string>('INTERNAL_API_KEY');
    return !!key && context.switchToHttp().getRequest().headers['x-api-key'] === key;
  }
}
