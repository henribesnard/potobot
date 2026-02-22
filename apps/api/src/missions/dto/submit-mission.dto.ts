import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsObject, IsOptional, IsString, Max, Min } from 'class-validator';

export class SubmitMissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  galaxyId!: number;

  @ApiProperty({ example: 11 })
  @IsInt()
  @Min(1)
  planetId!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  missionId!: number;

  @ApiProperty({
    example: { sequence: ['wake_up', 'wash', 'eat', 'dress', 'brush_teeth'] },
  })
  @IsObject()
  solution!: Record<string, unknown>;

  @ApiProperty({ example: 120, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  timeSpent?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(3)
  hintsUsed?: number;

  @ApiProperty({ example: 'good-key', required: false })
  @IsOptional()
  @IsString()
  missionSessionId?: string;
}
