# API Gateway (port 4000)

The single public entry point. It checks logins and forwards each request to the right service.
Each service has its own controller file, registered in `app.module.ts`.

Documentation: [menu-reviews-and-api-gateway.pdf](../../docs/menu-reviews-and-api-gateway.pdf)


## How to add your routes

1. Create `src/<name>.controller.ts`. Example (`src/delivery.controller.ts`, shortened):

```ts
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard, type AuthRequest } from './jwt-auth.guard.js';

@Controller('delivery')
export class DeliveryController {
  constructor(private readonly gateway: GatewayService) {}

  // Public route
  @Get('drivers')
  getDrivers() {
    return this.gateway.forward('delivery', 'GET', '/drivers');
  }

  // Login needed: the user id comes from the token
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: unknown, @Req() req: AuthRequest) {
    return this.gateway.forward('delivery', 'POST', '', body, { userId: req.user.sub });
  }
}
```

2. Import your controller in `src/app.module.ts` and add it to the `controllers` list.
3. Add `<NAME>_SERVICE_URL` to `.env.example`, your local `.env` and the gateway project on Vercel, then redeploy the gateway.

`forward(service, method, path, body, options)` calls `<NAME>_SERVICE_URL/<service><path>` and adds `x-api-key`.
A new service name must also be added to `ServiceName` in `src/gateway.service.ts`.
Options: `userId` is sent as `x-user-id`. `timeoutMs` changes the 5000 ms default (long polling uses 30000).
