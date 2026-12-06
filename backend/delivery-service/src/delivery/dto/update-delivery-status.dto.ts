import { IsIn } from 'class-validator';

export class UpdateDeliveryStatusDto {
  @IsIn(['picked_up', 'delivered'])
  status!: string;
}
