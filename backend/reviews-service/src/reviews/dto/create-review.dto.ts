import { IsInt, IsString, Max, Min } from 'class-validator';

// The user id is NOT in the body: it comes from the x-user-id header.
export class CreateReviewDto {
  @IsInt() @Min(1)
  restaurantId!: number;

  @IsInt() @Min(1) @Max(5)
  rating!: number;

  @IsString()
  comment!: string;
}
