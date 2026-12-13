import { Controller, Get } from '@nestjs/common';
// No guard here: anyone can check that the service is up.
@Controller('health')
export class HealthController {
  @Get()
  check() { return { service: 'reviews-service', status: 'ok' }; }
}
