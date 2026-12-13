import { IsBoolean } from 'class-validator';

export class UpdateOpenDto {
  @IsBoolean()
  isOpen!: boolean;
}
