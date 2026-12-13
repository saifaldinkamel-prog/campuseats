import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [JwtModule.registerAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      secret: config.getOrThrow<string>('JWT_SECRET'), signOptions: { expiresIn: '1d' },
    }),
  })],
  controllers: [AuthController],
  providers: [DatabaseService, AuthService, ApiKeyGuard],
})
export class AuthModule {}
