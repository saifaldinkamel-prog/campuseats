import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { GatewayService } from './gateway.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { LoggerMiddleware } from './logger.middleware.js';
import { HealthController } from './health.controller.js';
import { AuthController } from './auth.controller.js';
// Role 1
import { MenuController } from './menu.controller.js';
import { ReviewsController } from './reviews.controller.js';
// Role 2
import { CartController } from './cart.controller.js';
import { OrdersController } from './orders.controller.js';
// Role 3
import { PaymentsController } from './payments.controller.js';
import { CouponsController } from './coupons.controller.js';
// Role 4
import { DeliveryController } from './delivery.controller.js';
import { SupportController } from './support.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // JwtService checks tokens with the same JWT_SECRET as auth-service.
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.get<string>('JWT_SECRET') }),
    }),
  ],
  controllers: [
    HealthController, AuthController,
    MenuController, ReviewsController,   // Role 1
    CartController, OrdersController,    // Role 2
    PaymentsController, CouponsController, // Role 3
    DeliveryController, SupportController, // Role 4
  ],
  providers: [GatewayService, JwtAuthGuard],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
