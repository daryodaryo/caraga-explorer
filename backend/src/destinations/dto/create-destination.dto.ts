import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { DetailPlan } from '../entities/destination.entity';

export class CreateDestinationDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  province: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  image: string;

  @IsString()
  @IsNotEmpty()
  alt: string;

  @IsOptional()
  @IsBoolean()
  hiddenGem?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  budget?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsArray()
  gallery?: Array<{ src: string; alt: string }>;

  @IsOptional()
  @IsObject()
  plan?: DetailPlan;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}