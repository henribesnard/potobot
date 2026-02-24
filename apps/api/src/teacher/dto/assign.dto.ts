import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';

export class AssignDto {
  @ApiProperty({ enum: ['mission', 'challenge'] })
  @IsString()
  @IsIn(['mission', 'challenge'])
  type: 'mission' | 'challenge';

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  galaxyId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  planetId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  missionId?: number;

  @ApiProperty({ type: [String], example: ['all'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  targetStudents: string[];

  @ApiProperty({ required: false, example: '2026-12-31T23:59:59.000Z' })
  @IsOptional()
  @IsDateString()
  deadline?: string;
}
