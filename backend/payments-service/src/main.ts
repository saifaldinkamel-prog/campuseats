import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { LoggingInterceptor } from './common/logging.interceptor.js';

async function bootstrap() {
  // rawBody: true keeps the exact request bytes, needed to check the webhook signature.
  const app = await NestFactory.create(AppModule, { rawBody: true });
  const config = app.get(ConfigService);
  // Pipe: checks every DTO; whitelist removes fields the DTO does not list.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  // Interceptor: logs method, URL and time taken for every request.
  app.useGlobalInterceptors(new LoggingInterceptor());
  const port = Number(config.get<string>('PORT') || 4030);
  await app.listen(port, '0.0.0.0');
  console.log('payments-service running at http://localhost:' + port);
}
bootstrap();
