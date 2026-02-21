import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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
    const xpGained = this.calculateXp(stars);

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
    const streakData = this.calculateStreak(user.lastPlayedAt, user.streakDays, now);
    const newXp = user.xp + xpGained;
    const newLevel = this.calculateLevel(newXp);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        xp: newXp,
        level: newLevel,
        streakDays: streakData.streakDays,
        lastPlayedAt: now,
      },
    });

    return {
      progression: updatedProgression,
      xpGained,
      totalXp: newXp,
      level: newLevel,
      streakDays: streakData.streakDays,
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
    switch (stars) {
      case 3:
        return 100;
      case 2:
        return 50;
      case 1:
        return 25;
      default:
        return 0;
    }
  }

  calculateLevel(xp: number): number {
    // Chaque niveau necessite 200 XP de plus que le precedent
    // Niveau 1: 0 XP, Niveau 2: 200 XP, Niveau 3: 600 XP, etc.
    let level = 1;
    let xpRequired = 0;
    while (xp >= xpRequired + level * 200) {
      xpRequired += level * 200;
      level++;
    }
    return level;
  }

  calculateStreak(
    lastPlayedAt: Date | null,
    currentStreak: number,
    now: Date,
  ): { streakDays: number } {
    if (!lastPlayedAt) {
      return { streakDays: 1 };
    }

    const hoursSinceLastPlay = (now.getTime() - lastPlayedAt.getTime()) / (1000 * 60 * 60);

    if (hoursSinceLastPlay < 24) {
      // Meme jour ou jour suivant, maintenir le streak
      return { streakDays: currentStreak };
    } else if (hoursSinceLastPlay < 48) {
      // Jour suivant, incrementer
      return { streakDays: currentStreak + 1 };
    } else {
      // Plus de 48h, reset
      return { streakDays: 1 };
    }
  }
}
