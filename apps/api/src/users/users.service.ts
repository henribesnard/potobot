import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        progressions: true,
        achievements: { include: { achievement: true } },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    return user;
  }

  async updateMe(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.displayName !== undefined && { displayName: dto.displayName }),
        ...(dto.avatarId !== undefined && { avatarId: dto.avatarId }),
      },
      include: { profile: true },
    });
  }

  async getMyProgressions(userId: string) {
    return this.prisma.progression.findMany({
      where: { userId },
      orderBy: [{ galaxyId: 'asc' }, { planetId: 'asc' }, { missionId: 'asc' }],
    });
  }

  async getMyAchievements(userId: string) {
    return this.prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: 'desc' },
    });
  }

  async deleteMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });
  }
}
