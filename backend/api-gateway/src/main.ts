import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  // CORS only here: the browser calls the gateway, never a service directly.
  // FRONTEND_ORIGIN can hold the local and the Vercel URL, separated by commas.
  const origins = (config.get<string>('FRONTEND_ORIGIN') || 'http://localhost:3000').split(',');
  app.enableCors({ origin: origins.map((o) => o.trim()) });
  const port = Number(config.get<string>('PORT') || 4000);
  await app.listen(port, '0.0.0.0');
  console.log('api-gateway running at http://localhost:' + port);
}
bootstrap();
