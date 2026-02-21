import { IsInt, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CompleteMissionDto {
  @ApiProperty({ example: 1, description: 'ID de la galaxie' })
  @IsInt()
  @Min(1)
  galaxyId: number;

  @ApiProperty({ example: 1, description: 'ID de la planete' })
  @IsInt()
  @Min(1)
  planetId: number;

  @ApiProperty({ example: 1, description: 'ID de la mission' })
  @IsInt()
  @Min(1)
  missionId: number;

  @ApiProperty({ example: 85, description: 'Score obtenu (0-100)' })
  @IsInt()
  @Min(0)
  @Max(100)
  score: number;
}
