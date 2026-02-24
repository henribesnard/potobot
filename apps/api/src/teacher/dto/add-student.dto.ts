import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class AddStudentDto {
  @ApiProperty({ example: 'luna42' })
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  username: string;
}
