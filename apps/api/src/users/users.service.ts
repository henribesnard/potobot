import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import JSZip from 'jszip';
import { createCipheriv, createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { sanitizeText } from '../utils/sanitize.util';

export interface VoiceRecordingSummary {
  id: string;
  confirmed: boolean;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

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

    const safeUser = this.stripRefreshToken(user);
    return {
      ...safeUser,
      limitedMode: this.isLimitedMode(user.age, user.parentConsent),
    };
  }

  async updateMe(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.displayName !== undefined && { displayName: sanitizeText(dto.displayName) }),
        ...(dto.avatarId !== undefined && { avatarId: sanitizeText(dto.avatarId) }),
      },
      include: { profile: true },
    });

    const safeUser = this.stripRefreshToken(updated);
    return {
      ...safeUser,
      limitedMode: this.isLimitedMode(updated.age, updated.parentConsent),
    };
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

  async exportMe(userId: string): Promise<Buffer> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        progressions: true,
        achievements: { include: { achievement: true } },
        studentClasses: {
          include: {
            class: {
              select: { id: true, name: true, gradeLevel: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const voiceRecordings = await this.prisma.voiceRecording.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        confirmed: true,
        createdAt: true,
      },
    });

    const safeUser = this.stripRefreshToken(user);

    const payload = {
      generatedAt: new Date().toISOString(),
      schemaVersion: '1.0',
      user: {
        ...safeUser,
        limitedMode: this.isLimitedMode(user.age, user.parentConsent),
      },
      voiceRecordings,
      note: 'Les images de projets ne sont pas stockees dans cette version; seules les metadonnees utilisateur sont exportees.',
    };

    const zip = new JSZip();
    zip.file(
      'README.txt',
      'Export RGPD PotoBot. Consultez data/personal-data.json pour les donnees personnelles.',
    );
    zip.file('data/personal-data.json', JSON.stringify(payload, null, 2));
    zip.file('projects/README.txt', 'Aucune image de projet disponible dans cet export.');

    return zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });
  }

  async createVoiceRecording(userId: string, content: string, confirmed = false) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const encryptedBlob = this.encryptVoiceBlob(content);
    const created = await this.prisma.voiceRecording.create({
      data: {
        userId,
        encryptedBlob,
        confirmed,
      },
      select: {
        id: true,
        confirmed: true,
        createdAt: true,
      },
    });

    return created;
  }

  async getMyVoiceRecordings(userId: string): Promise<VoiceRecordingSummary[]> {
    return this.prisma.voiceRecording.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        confirmed: true,
        createdAt: true,
      },
    });
  }

  async deleteVoiceRecording(userId: string, recordingId: string) {
    const recording = await this.prisma.voiceRecording.findFirst({
      where: { id: recordingId, userId },
      select: { id: true },
    });

    if (!recording) {
      throw new NotFoundException('Enregistrement vocal introuvable');
    }

    await this.prisma.voiceRecording.delete({
      where: { id: recordingId },
    });
  }

  async purgeExpiredUnconfirmedVoiceRecordings() {
    const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    return this.prisma.voiceRecording.deleteMany({
      where: {
        confirmed: false,
        createdAt: { lt: cutoff },
      },
    });
  }

  async deleteMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        progressions: {
          select: { status: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const completedMissions = user.progressions.filter((progression) => {
      return progression.status === 'completed';
    }).length;

    await this.prisma.anonymizedDeletion.create({
      data: {
        age: user.age,
        level: user.level,
        xp: user.xp,
        completedMissions,
      },
    });

    await this.prisma.user.delete({
      where: { id: userId },
    });

    if (user.parentEmail) {
      this.notificationsService.sendDeletionConfirmationEmail({
        parentEmail: user.parentEmail,
        childDisplayName: user.displayName,
      });
    }
  }

  private isLimitedMode(age: number | null | undefined, parentConsent: boolean): boolean {
    return age !== null && age !== undefined && age < 13 && !parentConsent;
  }

  private getVoiceEncryptionKey(): Buffer {
    const rawKey = this.configService.get<string>('VOICE_ENCRYPTION_KEY');
    if (rawKey) {
      const normalized = rawKey.trim();
      if (/^[a-fA-F0-9]{64}$/.test(normalized)) {
        return Buffer.from(normalized, 'hex');
      }

      const maybeBase64 = Buffer.from(normalized, 'base64');
      if (maybeBase64.length === 32) {
        return maybeBase64;
      }

      return createHash('sha256').update(normalized).digest();
    }

    const jwtSecret =
      this.configService.get<string>('JWT_SECRET') ?? 'dev-secret-change-in-production';
    return createHash('sha256').update(`voice:${jwtSecret}`).digest();
  }

  private encryptVoiceBlob(content: string): string {
    const key = this.getVoiceEncryptionKey();
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(content, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return `v1.${iv.toString('base64')}.${authTag.toString('base64')}.${encrypted.toString('base64')}`;
  }

  private stripRefreshToken<T extends { refreshToken: string | null }>(
    entity: T,
  ): Omit<T, 'refreshToken'> {
    const { refreshToken: removedRefreshToken, ...safe } = entity;
    void removedRefreshToken;
    return safe;
  }
}
