import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  Body,
  Param,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';
import { CreateVoiceRecordingDto } from './dto/create-voice-recording.dto';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Obtenir mon profil complet' })
  @ApiResponse({ status: 200, description: 'Profil complet avec relations' })
  async getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.getMe(user.sub);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Mettre a jour mon profil' })
  @ApiResponse({ status: 200, description: 'Profil mis a jour' })
  async updateMe(@CurrentUser() user: JwtPayload, @Body() dto: UpdateUserDto) {
    return this.usersService.updateMe(user.sub, dto);
  }

  @Get('me/progression')
  @ApiOperation({ summary: 'Obtenir mes progressions' })
  @ApiResponse({ status: 200, description: 'Liste des progressions' })
  async getMyProgressions(@CurrentUser() user: JwtPayload) {
    return this.usersService.getMyProgressions(user.sub);
  }

  @Get('me/achievements')
  @ApiOperation({ summary: 'Obtenir mes achievements' })
  @ApiResponse({ status: 200, description: 'Liste des achievements debloques' })
  async getMyAchievements(@CurrentUser() user: JwtPayload) {
    return this.usersService.getMyAchievements(user.sub);
  }

  @Get('me/export')
  @ApiOperation({ summary: 'Exporter mes donnees personnelles (RGPD)' })
  @ApiResponse({ status: 200, description: 'Archive ZIP des donnees personnelles' })
  async exportMe(@CurrentUser() user: JwtPayload, @Res() res: Response) {
    const zip = await this.usersService.exportMe(user.sub);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="potobot-personal-data.zip"');
    res.send(zip);
  }

  @Post('me/voice-recordings')
  @ApiOperation({ summary: 'Ajouter un enregistrement vocal chiffre' })
  @ApiResponse({ status: 201, description: 'Enregistrement vocal cree' })
  async createVoiceRecording(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateVoiceRecordingDto,
  ) {
    return this.usersService.createVoiceRecording(user.sub, dto.content, dto.confirmed ?? false);
  }

  @Get('me/voice-recordings')
  @ApiOperation({ summary: 'Lister mes enregistrements vocaux (metadonnees)' })
  async getVoiceRecordings(@CurrentUser() user: JwtPayload) {
    return this.usersService.getMyVoiceRecordings(user.sub);
  }

  @Delete('me/voice-recordings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un enregistrement vocal' })
  async deleteVoiceRecording(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    await this.usersService.deleteVoiceRecording(user.sub, id);
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer mon compte (RGPD)' })
  @ApiResponse({ status: 204, description: 'Compte supprime' })
  async deleteMe(@CurrentUser() user: JwtPayload) {
    await this.usersService.deleteMe(user.sub);
  }
}
