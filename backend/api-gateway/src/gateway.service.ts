import {
  BadGatewayException, HttpException, Injectable,
  InternalServerErrorException, ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type ServiceName = 'auth' | 'menu' | 'reviews' | 'cart' | 'orders'
  | 'payments' | 'coupons' | 'delivery' | 'support';

@Injectable()
export class GatewayService {
  constructor(private readonly config: ConfigService) {}

  async forward(
    service: ServiceName, method: string, path = '', body?: unknown,
    options: { userId?: number; timeoutMs?: number } = {},
  ) {
    // Only predefined destinations can be reached: menu -> MENU_SERVICE_URL, etc.
    const baseUrl = this.config.get<string>(`${service.toUpperCase()}_SERVICE_URL`);
    if (!baseUrl) throw new InternalServerErrorException('Missing service URL configuration');

    // Every service checks x-api-key; x-user-id tells it who is logged in.
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-api-key': this.config.get<string>('INTERNAL_API_KEY') || '',
    };
    if (options.userId !== undefined) headers['x-user-id'] = String(options.userId);

    let response: Response;
    try {
      // Remove a trailing "/" from the URL so we never send "//menu".
      response = await fetch(`${baseUrl.replace(/\/$/, '')}/${service}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(options.timeoutMs ?? 5000), // Support long polling passes 30000
      });
    } catch {
      throw new ServiceUnavailableException(`${service} service is unavailable`);
    }

    // Each service owns its error messages; return them through the gateway.
    let result: unknown;
    try {
      result = await response.json();
    } catch {
      throw new BadGatewayException('Service returned an invalid response');
    }
    if (!response.ok) throw new HttpException(result as object, response.status);
    return result;
  }
}
