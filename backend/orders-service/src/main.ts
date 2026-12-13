import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { LoggingInterceptor } from './common/logging.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalInterceptors(new LoggingInterceptor());
  const origins = config.getOrThrow<string>('FRONTEND_ORIGIN').split(',').map(url => url.trim());
  app.enableCors({ origin: origins });
  const port = Number(config.get('PORT') || 4021);
  await app.listen(port, '0.0.0.0');
  console.log('orders-service running at http://localhost:' + port);
}
bootstrap();
