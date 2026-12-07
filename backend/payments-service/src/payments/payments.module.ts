import { Module } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { WebhookController } from './webhook.controller.js';

@Module({
  controllers: [PaymentsController, WebhookController],
  providers: [DatabaseService, PaymentsService],
})
export class PaymentsModule {}
