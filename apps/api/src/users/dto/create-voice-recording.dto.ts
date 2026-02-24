import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateVoiceRecordingDto {
  @ApiProperty({
    description:
      'Contenu vocal serialise (texte/base64) avant chiffrement. Le backend chiffre avant stockage.',
    minLength: 1,
    maxLength: 1000000,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(1000000)
  content: string;

  @ApiProperty({
    description: 'Enregistrement confirme explicitement par le parent',
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  confirmed?: boolean;
}
