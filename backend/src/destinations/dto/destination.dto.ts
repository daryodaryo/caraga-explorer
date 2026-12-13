import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { DestinationPlan, GalleryItem } from '../../database/entities';
import { Type } from 'class-transformer';

export class FilterDestinationsDto {
  @ApiPropertyOptional({ description: 'Search by name, province, or description' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: ['All', 'Beaches', 'Waterfalls', 'Nature & Parks', 'Cultural Attractions'],
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Filter only hidden gems (true/false)' })
  @IsOptional()
  @IsString()
  hiddenGem?: string;
}

export class CreateDestinationDto {
  @ApiProperty({ example: 'tinuy-an-falls' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  id: string;

  @ApiProperty({ example: 'Tinuy-an Falls' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  name: string;

  @ApiProperty({ example: 'Bislig, Surigao del Sur' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  province: string;

  @ApiProperty({
    enum: ['Beaches', 'Waterfalls', 'Nature & Parks', 'Cultural Attractions'],
  })
  @IsIn(['Beaches', 'Waterfalls', 'Nature & Parks', 'Cultural Attractions'])
  category: 'Beaches' | 'Waterfalls' | 'Nature & Parks' | 'Cultural Attractions';

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '/images/tinuy-an-falls.jpg' })
  @IsString()
  @IsNotEmpty()
  image: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  alt: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  hiddenGem?: boolean;

  @ApiPropertyOptional({ example: '₱1,500 – ₱2,200' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  budget?: string;

  @ApiPropertyOptional({ example: 'Half-Day (4–5 hrs)' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  duration?: string;

  @ApiPropertyOptional({ type: 'array' })
  @IsOptional()
  @IsArray()
  @Type(() => Object)
  gallery?: GalleryItem[];

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional()
  @IsObject()
  plan?: DestinationPlan;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class UpdateDestinationDto extends PartialType(CreateDestinationDto) {}

export class CreateReviewDto {
  @ApiProperty({ example: 'Maria Santos' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ minimum: 1, maximum: 5, example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'The bamboo raft right under the main curtain was unforgettable!' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1500)
  comment: string;
}
