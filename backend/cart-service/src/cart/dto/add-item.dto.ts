import { IsInt, Min } from 'class-validator';

export class AddItemDto {
  @IsInt() @Min(1) itemId!: number;
  @IsInt() @Min(1) quantity!: number;
}
