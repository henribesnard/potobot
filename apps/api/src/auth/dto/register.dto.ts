import {
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsEmail,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'luna42', description: "Nom d'utilisateur unique" })
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username: string;

  @ApiProperty({ example: 'Luna', description: "Nom d'affichage" })
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  displayName: string;

  @ApiProperty({ example: 8, description: "Age de l'enfant", required: false })
  @IsOptional()
  @IsInt()
  @Min(4)
  @Max(16)
  age?: number;

  @ApiProperty({
    example: 'parent@email.com',
    description: 'Email du parent (obligatoire si age < 13)',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  parentEmail?: string;
}
