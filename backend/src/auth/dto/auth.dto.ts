import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Juan Dela Cruz' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName: string;

  @ApiProperty({ example: 'juan@caragaexplorer.ph' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 6, example: 'Secret123' })
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  password: string;
}

export class LoginDto {
  @ApiProperty({ example: 'juan@caragaexplorer.ph' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Secret123' })
  @IsString()
  @IsNotEmpty()
  password: string;
}