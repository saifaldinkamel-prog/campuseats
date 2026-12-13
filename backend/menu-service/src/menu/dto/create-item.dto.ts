import { IsInt, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateItemDto {
  @IsInt() @Min(1)
  restaurantId!: number;

  @IsString() @IsNotEmpty()
  name!: string;

  @IsNumber() @Min(0)
  price!: number; // EGP
}
