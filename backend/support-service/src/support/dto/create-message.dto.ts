import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  text!: string;

  @IsIn(['customer', 'agent'])
  from!: string;
}
