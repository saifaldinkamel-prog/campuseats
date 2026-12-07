import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsInt()
  @Min(1)
  orderId!: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  couponCode?: string;
}
