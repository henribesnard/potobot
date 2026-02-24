import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';
import { ChallengesService } from './challenges.service';

@ApiTags('challenges')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get('current')
  @ApiOperation({ summary: 'Defi hebdomadaire courant' })
  @ApiResponse({ status: 200, description: 'Defi courant retourne' })
  getCurrent(@CurrentUser() user: JwtPayload) {
    return this.challengesService.getCurrentChallenge(user.sub);
  }
}
