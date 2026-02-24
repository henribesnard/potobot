import { Injectable, NotFoundException } from '@nestjs/common';
import { generateWeeklyChallenge, skillTree } from '@potobot/shared';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ChallengesService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrentChallenge(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        progressions: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const completedByPlanet = new Set<string>();
    for (const progression of user.progressions) {
      if (progression.status !== 'completed') {
        continue;
      }
      completedByPlanet.add(`${progression.galaxyId}-${progression.planetId}`);
    }

    const masteredSkills = skillTree
      .filter((node) => completedByPlanet.has(`${node.galaxyId}-${node.planetId}`))
      .map((node) => node.id);

    const challenge = generateWeeklyChallenge(new Date(), masteredSkills);

    return {
      ...challenge,
      rankingEnabled: false,
    };
  }
}
