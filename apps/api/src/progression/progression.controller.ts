import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProgressionService } from './progression.service';
import { StartMissionDto } from './dto/start-mission.dto';
import { CompleteMissionDto } from './dto/complete-mission.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';

@ApiTags('progression')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('progression')
export class ProgressionController {
  constructor(private readonly progressionService: ProgressionService) {}

  @Post('start')
  @ApiOperation({ summary: 'Demarrer une mission' })
  @ApiResponse({ status: 201, description: 'Mission demarree' })
  @ApiResponse({ status: 400, description: 'Mission precedente non completee' })
  async startMission(@CurrentUser() user: JwtPayload, @Body() dto: StartMissionDto) {
    return this.progressionService.startMission(user.sub, dto);
  }

  @Post('complete')
  @ApiOperation({ summary: 'Completer une mission' })
  @ApiResponse({ status: 201, description: 'Mission completee avec resultats' })
  async completeMission(@CurrentUser() user: JwtPayload, @Body() dto: CompleteMissionDto) {
    return this.progressionService.completeMission(user.sub, dto);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Resume de progression' })
  @ApiResponse({ status: 200, description: 'Resume avec XP, niveau, streaks, galaxies' })
  async getSummary(@CurrentUser() user: JwtPayload) {
    return this.progressionService.getSummary(user.sub);
  }
}
