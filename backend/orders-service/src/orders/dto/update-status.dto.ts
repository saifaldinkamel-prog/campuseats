import { IsIn } from 'class-validator';

export class UpdateStatusDto {
  @IsIn(['placed', 'paid', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']) status!: string;
}
