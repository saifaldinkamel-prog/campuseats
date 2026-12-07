import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class RedeemCouponDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsInt()
  @Min(1)
  userId!: number;

  @IsInt()
  @Min(1)
  orderId!: number;
}
