import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { WebhookSignatureGuard } from '../common/webhook-signature.guard.js';
import { WebhookEventDto } from './dto/webhook-event.dto.js';
import { PaymentsService } from './payments.service.js';

// Real-time feature (webhook): the payment provider's SERVER calls this route.
// No ApiKeyGuard here: the provider does not know our key, it signs the body instead.
@Controller('payments')
export class WebhookController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('webhook')
  @UseGuards(WebhookSignatureGuard)
  @HttpCode(200) // answer with 200, otherwise the provider sends it again
  handle(@Body() dto: WebhookEventDto) { return this.payments.handleWebhook(dto); }
}
