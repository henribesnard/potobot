import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateClassDto {
  @ApiProperty({ example: 'CE1 - Mme Dupont' })
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  name: string;

  @ApiProperty({ example: 'CE1' })
  @IsString()
  @MinLength(2)
  @MaxLength(10)
  gradeLevel: string;
}
