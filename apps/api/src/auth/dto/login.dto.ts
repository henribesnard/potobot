import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'luna42', description: "Nom d'utilisateur" })
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username: string;
}
