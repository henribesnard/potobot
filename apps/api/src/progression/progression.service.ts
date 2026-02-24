import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import {
  achievements as achievementDefinitions,
  calculateMissionXP,
  evaluateAchievements,
  curriculum,
  levelFromXP,
  streakXpMultiplier,
  updateDailyStreak,
} from '@potobot/shared';
import { PrismaService } from '../database/prisma.service';
import { StartMissionDto } from './dto/start-mission.dto';
import { CompleteMissionDto } from './dto/complete-mission.dto';

@Injectable()
export class ProgressionService {
  constructor(private readonly prisma: PrismaService) {}

  async startMission(userId: string, dto: StartMissionDto) {
    // Verifier si la mission precedente est completee (sauf mission 1.1.1)
    if (dto.missionId > 1) {
      const previousMission = await this.prisma.progression.findUnique({
        where: {
          userId_galaxyId_planetId_missionId: {
            userId,
            galaxyId: dto.galaxyId,
            planetId: dto.planetId,
            missionId: dto.missionId - 1,
          },
        },
      });

      if (!previousMission || previousMission.status !== 'completed') {
        throw new BadRequestException('La mission precedente doit etre completee');
      }
    }

    // Creer ou mettre a jour la progression
    const progression = await this.prisma.progression.upsert({
      where: {
        userId_galaxyId_planetId_missionId: {
          userId,
          galaxyId: dto.galaxyId,
          planetId: dto.planetId,
          missionId: dto.missionId,
        },
      },
      update: {
        status: 'in_progress',
        attempts: { increment: 1 },
      },
      create: {
        userId,
        galaxyId: dto.galaxyId,
        planetId: dto.planetId,
        missionId: dto.missionId,
        status: 'in_progress',
        attempts: 1,
      },
    });

    return progression;
  }

  async completeMission(userId: string, dto: CompleteMissionDto) {
    const progression = await this.prisma.progression.findUnique({
      where: {
        userId_galaxyId_planetId_missionId: {
          userId,
          galaxyId: dto.galaxyId,
          planetId: dto.planetId,
          missionId: dto.missionId,
        },
      },
    });

    if (!progression) {
      throw new NotFoundException("Progression non trouvee - lancez la mission d'abord");
    }

    if (progression.status !== 'in_progress') {
      throw new BadRequestException("La mission n'est pas en cours");
    }

    // Calculer les etoiles
    const stars = this.calculateStars(dto.score);
    const baseXp = this.calculateXp(stars);

    // Mettre a jour la progression
    const updatedProgression = await this.prisma.progression.update({
      where: { id: progression.id },
      data: {
        status: 'completed',
        score: dto.score,
        starsEarned: stars,
        completedAt: new Date(),
      },
    });

    // Mettre a jour le XP et le streak de l'utilisateur
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const now = new Date();
    const streakData = this.calculateStreak(
      user.lastPlayedAt,
      user.streakDays,
      user.streakBest ?? user.streakDays,
      now,
    );
    const xpGained = Math.max(0, Math.round(baseXp * streakXpMultiplier(streakData.streakDays)));
    const newXp = user.xp + xpGained;
    const newLevel = this.calculateLevel(newXp);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        xp: newXp,
        level: newLevel,
        streakDays: streakData.streakDays,
        streakBest: streakData.streakBest,
        lastPlayedAt: now,
      },
    });

    const unlockedAchievements = await this.unlockAchievements(userId, {
      newLevel,
      newStreakDays: streakData.streakDays,
    });

    return {
      progression: updatedProgression,
      xpGained,
      totalXp: newXp,
      level: newLevel,
      streakDays: streakData.streakDays,
      unlockedAchievements,
    };
  }

  async getSummary(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const progressions = await this.prisma.progression.findMany({
      where: { userId },
    });

    // Regrouper par galaxie
    const galaxyMap = new Map<number, { total: number; completed: number }>();
    for (const p of progressions) {
      const entry = galaxyMap.get(p.galaxyId) ?? { total: 0, completed: 0 };
      entry.total++;
      if (p.status === 'completed') entry.completed++;
      galaxyMap.set(p.galaxyId, entry);
    }

    const galaxies = Array.from(galaxyMap.entries()).map(([galaxyId, data]) => ({
      galaxyId,
      total: data.total,
      completed: data.completed,
      percentage: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0,
    }));

    return {
      xp: user.xp,
      level: user.level,
      streakDays: user.streakDays,
      galaxies,
    };
  }

  calculateStars(score: number): number {
    if (score >= 90) return 3;
    if (score >= 70) return 2;
    if (score >= 50) return 1;
    return 0;
  }

  calculateXp(stars: number): number {
    return calculateMissionXP(stars, 0, 1);
  }

  calculateLevel(xp: number): number {
    return levelFromXP(xp);
  }

  calculateStreak(
    lastPlayedAt: Date | null,
    currentStreak: number,
    bestStreak: number,
    now: Date,
  ): { streakDays: number; streakBest: number } {
    return updateDailyStreak(lastPlayedAt, currentStreak, bestStreak, now);
  }

  private async unlockAchievements(
    userId: string,
    context: { newLevel: number; newStreakDays: number },
  ): Promise<string[]> {
    const prismaAny = this.prisma as unknown as {
      achievement?: {
        findUnique: (args: { where: { code: string } }) => Promise<{ id: string } | null>;
        create: (args: {
          data: {
            code: string;
            title: string;
            description: string;
            iconUrl: string;
            xpReward: number;
          };
        }) => Promise<{ id: string }>;
      };
      userAchievement?: {
        findMany: (args: {
          where: { userId: string };
          include: { achievement: true };
        }) => Promise<Array<{ achievement: { code: string } }>>;
        upsert: (args: {
          where: { userId_achievementId: { userId: string; achievementId: string } };
          update: Record<string, never>;
          create: { userId: string; achievementId: string };
        }) => Promise<unknown>;
      };
    };

    if (!prismaAny.achievement || !prismaAny.userAchievement) {
      return [];
    }

    const progressions = await this.prisma.progression.findMany({
      where: { userId },
    });

    const completed = progressions.filter((progression) => progression.status === 'completed');
    const perfectMissions = completed.filter((progression) => progression.starsEarned === 3).length;

    const totalPlanetsByGalaxy: Record<number, number> = {};
    for (const galaxy of curriculum) {
      totalPlanetsByGalaxy[galaxy.id] = galaxy.planets.length;
    }

    const unlockedPlanetsByGalaxy: Record<number, number> = {};
    const completedPlanetSet = new Set<string>();
    for (const galaxy of curriculum) {
      for (const planet of galaxy.planets) {
        const missions = completed.filter(
          (progression) => progression.galaxyId === galaxy.id && progression.planetId === planet.id,
        );
        if (missions.length >= planet.missions.length) {
          completedPlanetSet.add(`${galaxy.id}-${planet.id}`);
        }
      }
      unlockedPlanetsByGalaxy[galaxy.id] = Array.from(completedPlanetSet).filter((key) =>
        key.startsWith(`${galaxy.id}-`),
      ).length;
    }

    const completedGalaxies = curriculum
      .filter((galaxy) => (unlockedPlanetsByGalaxy[galaxy.id] ?? 0) >= galaxy.planets.length)
      .map((galaxy) => galaxy.id);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return [];
    }

    const existing = await prismaAny.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
    });
    const alreadyUnlocked = existing.map((entry) => entry.achievement.code);

    const newCodes = evaluateAchievements(
      {
        completedMissions: completed.length,
        perfectMissions,
        tapsCount: user.tapCount ?? 0,
        level: context.newLevel,
        streakDays: context.newStreakDays,
        unlockedPlanetsByGalaxy,
        totalPlanetsByGalaxy,
        completedGalaxies,
      },
      alreadyUnlocked,
    );

    for (const code of newCodes) {
      let achievement = await prismaAny.achievement.findUnique({ where: { code } });
      if (!achievement) {
        const definition = achievementDefinitions.find((entry) => entry.code === code);
        if (!definition) {
          continue;
        }
        achievement = await prismaAny.achievement.create({
          data: {
            code: definition.code,
            title: definition.title,
            description: definition.description,
            iconUrl: definition.iconUrl,
            xpReward: definition.xpReward,
          },
        });
      }

      await prismaAny.userAchievement.upsert({
        where: {
          userId_achievementId: {
            userId,
            achievementId: achievement.id,
          },
        },
        update: {},
        create: {
          userId,
          achievementId: achievement.id,
        },
      });
    }

    return newCodes;
  }
}
