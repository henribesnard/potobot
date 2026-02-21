import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';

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

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer mon compte (RGPD)' })
  @ApiResponse({ status: 204, description: 'Compte supprime' })
  async deleteMe(@CurrentUser() user: JwtPayload) {
    await this.usersService.deleteMe(user.sub);
  }
}
