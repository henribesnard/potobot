import { Injectable, NotFoundException } from '@nestjs/common';
import {
  MissionEngine,
  getMissionDefinition,
  getMissionDefinitionByIds,
  type MissionSolution,
} from '@potobot/mission-engine';
import { ProgressionService } from '../progression/progression.service';
import { SubmitMissionDto } from './dto/submit-mission.dto';

@Injectable()
export class MissionsService {
  constructor(private readonly progressionService: ProgressionService) {}

  getMissionDefinition(galaxyId: number, planetId: number, missionId: number) {
    const definition = getMissionDefinitionByIds(galaxyId, planetId, missionId);
    if (!definition) {
      throw new NotFoundException('Mission introuvable');
    }

    return definition;
  }

  async submitMission(userId: string, dto: SubmitMissionDto) {
    const definition = getMissionDefinition(dto.galaxyId, dto.planetId, dto.missionId);
    if (!definition) {
      throw new NotFoundException('Mission introuvable');
    }

    await this.progressionService.startMission(userId, {
      galaxyId: dto.galaxyId,
      planetId: dto.planetId,
      missionId: dto.missionId,
    });

    const engine = new MissionEngine();
    engine.load(definition);
    engine.executeAction({
      type: 'set-solution',
      payload: dto.solution as MissionSolution,
    });

    const hintsUsed = Math.min(dto.hintsUsed ?? 0, 3);
    for (let level = 1; level <= hintsUsed; level += 1) {
      engine.getHint(level as 1 | 2 | 3);
    }

    if (dto.timeSpent !== undefined) {
      engine.setElapsedTime(dto.timeSpent);
    }

    const validation = engine.validate();
    const score = engine.getScore();

    if (!validation.success) {
      return {
        success: false,
        validation,
        score,
        message: 'Solution incorrecte, mission a retenter.',
      };
    }

    const progression = await this.progressionService.completeMission(userId, {
      galaxyId: dto.galaxyId,
      planetId: dto.planetId,
      missionId: dto.missionId,
      score: score.score,
    });

    return {
      success: true,
      validation,
      score,
      progression,
    };
  }

  getLeaderboard(missionId: string) {
    return {
      missionId,
      entries: [],
    };
  }
}
