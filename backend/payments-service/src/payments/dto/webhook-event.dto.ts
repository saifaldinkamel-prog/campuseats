import { IsIn, IsInt, Min } from 'class-validator';

export class WebhookEventDto {
  @IsIn(['payment.succeeded', 'payment.failed'])
  event!: string;

  @IsInt()
  @Min(1)
  paymentId!: number;
}
