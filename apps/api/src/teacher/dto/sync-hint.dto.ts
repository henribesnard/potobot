import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class SyncHintDto {
  @ApiProperty({ example: 'Pense a utiliser une boucle.' })
  @IsString()
  @MinLength(3)
  @MaxLength(280)
  message: string;
}
