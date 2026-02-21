import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({ example: 'Luna Star', description: "Nom d'affichage", required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  displayName?: string;

  @ApiProperty({ example: 'rocket', description: "ID de l'avatar", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  avatarId?: string;
}
