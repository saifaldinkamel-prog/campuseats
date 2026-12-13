import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { LoggingInterceptor } from './common/logging.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  // Pipe: check every body against its DTO and drop unknown fields.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  // Interceptor: log method, URL and time taken for every request.
  app.useGlobalInterceptors(new LoggingInterceptor());
  // This service is called by the API Gateway, not the browser (no CORS here).
  const port = Number(config.get<string>('PORT') || 4011);
  await app.listen(port, '0.0.0.0');
  console.log('reviews-service running at http://localhost:' + port);
}
bootstrap();
