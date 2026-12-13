import { ArrayNotEmpty, IsArray, IsInt, IsNotEmpty, IsNumber, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class ItemDto {
  @IsInt() @Min(1) itemId!: number;
  @IsString() @IsNotEmpty() name!: string;
  @IsNumber() @Min(0) price!: number;
  @IsInt() @Min(1) quantity!: number;
}

export class CreateOrderDto {
  @IsInt() @Min(1) userId!: number;
  @IsInt() @Min(1) restaurantId!: number;
  @IsArray() @ArrayNotEmpty() @ValidateNested({ each: true }) @Type(() => ItemDto) items!: ItemDto[];
  @IsString() @IsNotEmpty() address!: string;
}
