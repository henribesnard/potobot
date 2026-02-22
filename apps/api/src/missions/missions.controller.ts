import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';
import { SubmitMissionDto } from './dto/submit-mission.dto';
import { MissionsService } from './missions.service';

@ApiTags('missions')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('missions')
export class MissionsController {
  constructor(private readonly missionsService: MissionsService) {}

  @Get(':galaxyId/:planetId/:missionId')
  @ApiOperation({ summary: "Obtenir la definition d'une mission" })
  @ApiResponse({ status: 200, description: 'Definition de mission retournee' })
  @ApiResponse({ status: 404, description: 'Mission introuvable' })
  getMissionDefinition(
    @Param('galaxyId', ParseIntPipe) galaxyId: number,
    @Param('planetId', ParseIntPipe) planetId: number,
    @Param('missionId', ParseIntPipe) missionId: number,
  ) {
    return this.missionsService.getMissionDefinition(galaxyId, planetId, missionId);
  }

  @Post('submit')
  @ApiOperation({ summary: 'Soumettre le resultat dune mission' })
  @ApiResponse({ status: 201, description: 'Score et etoiles retournes' })
  submitMission(@CurrentUser() user: JwtPayload, @Body() dto: SubmitMissionDto) {
    return this.missionsService.submitMission(user.sub, dto);
  }

  @Get('leaderboard/:missionId')
  @ApiOperation({ summary: 'Classement optionnel mission' })
  @ApiResponse({ status: 200, description: 'Leaderboard retourne' })
  getLeaderboard(@Param('missionId') missionId: string) {
    return this.missionsService.getLeaderboard(missionId);
  }
}
