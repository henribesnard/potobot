import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartMissionDto {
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
}
