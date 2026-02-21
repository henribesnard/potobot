import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ParentConsentDto {
  @ApiProperty({ description: "ID de l'utilisateur" })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Token de consentement parental' })
  @IsString()
  consentToken: string;
}
