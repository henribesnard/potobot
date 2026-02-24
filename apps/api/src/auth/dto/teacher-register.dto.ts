import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class TeacherRegisterDto {
  @ApiProperty({ example: 'teacher@ecole.fr' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SuperSecret123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @ApiProperty({ example: 'Marie' })
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  firstName: string;

  @ApiProperty({ example: 'Dupont' })
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  lastName: string;

  @ApiProperty({ example: 'ECOLE-DEMO' })
  @IsString()
  @MinLength(4)
  @MaxLength(32)
  schoolCode: string;
}
