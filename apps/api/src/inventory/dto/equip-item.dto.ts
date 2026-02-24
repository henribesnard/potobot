import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class EquipItemDto {
  @ApiProperty({ example: 'hat-cap', description: "ID de l'item a equiper" })
  @IsString()
  @MinLength(3)
  itemId: string;
}
