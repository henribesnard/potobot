import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, Max, Min } from 'class-validator';

export class SyncProgressDto {
  @ApiProperty({ example: 'user-1' })
  @IsString()
  studentId: string;

  @ApiProperty({ example: 42 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  progress: number;
}
