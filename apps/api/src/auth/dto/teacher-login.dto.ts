import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class TeacherLoginDto {
  @ApiProperty({ example: 'teacher@ecole.fr' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SuperSecret123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
