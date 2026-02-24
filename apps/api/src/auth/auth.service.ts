import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../database/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TeacherRegisterDto } from './dto/teacher-register.dto';
import { TeacherLoginDto } from './dto/teacher-login.dto';
import { NotificationsService } from '../notifications/notifications.service';
import type { JwtPayload } from './decorators/current-user.decorator';
import { sanitizeEmail, sanitizeText, sanitizeUsername } from '../utils/sanitize.util';

const CONSENT_TOKEN_TTL_MS = 72 * 60 * 60 * 1000;

interface ConsentTokenPayload {
  sub: string;
  parentEmail: string;
  intent: 'parent-consent';
}

export interface ConsentState {
  required: boolean;
  granted: boolean;
  expiresAt: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async register(dto: RegisterDto) {
    const username = sanitizeUsername(dto.username);
    const displayName = sanitizeText(dto.displayName);
    const parentEmail = dto.parentEmail ? sanitizeEmail(dto.parentEmail) : undefined;
    const requiresConsent = dto.age !== undefined && dto.age < 13;

    const existing = await this.prisma.user.findUnique({
      where: { username },
    });

    if (existing) {
      throw new ConflictException("Ce nom d'utilisateur est deja pris");
    }

    if (requiresConsent && !parentEmail) {
      throw new BadRequestException("L'email du parent est obligatoire pour les moins de 13 ans");
    }

    const consentRequestedAt = requiresConsent ? new Date() : null;
    const consentTokenExpiresAt = requiresConsent
      ? new Date(Date.now() + CONSENT_TOKEN_TTL_MS)
      : null;

    const user = await this.prisma.user.create({
      data: {
        username,
        displayName,
        age: dto.age,
        parentEmail,
        ...(requiresConsent && {
          consentRequestedAt,
          consentTokenExpiresAt,
        }),
        ...(dto.avatarId !== undefined && { avatarId: sanitizeText(dto.avatarId) }),
        profile: {
          create: {
            ...(dto.potobotName !== undefined && { potobotName: sanitizeText(dto.potobotName) }),
            ...(dto.initialLevel !== undefined && { initialLevel: dto.initialLevel }),
          },
        },
      },
      include: { profile: true },
    });

    if (requiresConsent && user.parentEmail && consentTokenExpiresAt) {
      await this.sendConsentEmail(user.id, user.parentEmail, consentTokenExpiresAt);
    }

    const tokens = await this.generateTokens(user.id, user.username);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    const consent = this.buildConsentState(
      user.age,
      user.parentConsent,
      user.consentTokenExpiresAt,
    );

    return {
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarId: user.avatarId,
        age: user.age,
        level: user.level,
        xp: user.xp,
      },
      consent,
      limitedMode: consent.required && !consent.granted,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(dto: LoginDto) {
    const username = sanitizeUsername(dto.username);
    const now = Date.now();
    let user = await this.prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const needsConsentRefresh =
      user.age !== null &&
      user.age !== undefined &&
      user.age < 13 &&
      !user.parentConsent &&
      Boolean(user.parentEmail) &&
      (!user.consentTokenExpiresAt || user.consentTokenExpiresAt.getTime() <= now);

    if (needsConsentRefresh && user.parentEmail) {
      const parentEmail = user.parentEmail;
      const newExpiry = new Date(Date.now() + CONSENT_TOKEN_TTL_MS);
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          consentRequestedAt: new Date(),
          consentTokenExpiresAt: newExpiry,
        },
      });
      await this.sendConsentEmail(user.id, parentEmail, newExpiry);
    }

    const tokens = await this.generateTokens(user.id, user.username);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    const consent = this.buildConsentState(
      user.age,
      user.parentConsent,
      user.consentTokenExpiresAt,
    );

    return {
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarId: user.avatarId,
        age: user.age,
        level: user.level,
        xp: user.xp,
      },
      consent,
      limitedMode: consent.required && !consent.granted,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async registerTeacher(dto: TeacherRegisterDto) {
    const email = sanitizeEmail(dto.email);
    const existing = await this.prisma.teacher.findUnique({
      where: { email },
    });
    if (existing) {
      throw new ConflictException('Cet email enseignant est deja utilise');
    }

    const school = await this.prisma.school.findUnique({
      where: { code: sanitizeText(dto.schoolCode) },
    });
    if (!school) {
      throw new BadRequestException('Code ecole invalide');
    }

    if (school.activationUsed) {
      throw new ConflictException('Ce code ecole a deja ete utilise');
    }

    const passwordHash = await hash(dto.password, 12);
    const teacher = await this.prisma.teacher.create({
      data: {
        email,
        firstName: sanitizeText(dto.firstName),
        lastName: sanitizeText(dto.lastName),
        passwordHash,
        schoolId: school.id,
      },
      include: { school: true },
    });

    await this.prisma.school.update({
      where: { id: school.id },
      data: { activationUsed: true },
    });

    const tokens = await this.generateTeacherTokens(teacher.id, teacher.email);
    await this.prisma.teacher.update({
      where: { id: teacher.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      teacher: {
        id: teacher.id,
        email: teacher.email,
        firstName: teacher.firstName,
        lastName: teacher.lastName,
        schoolId: teacher.schoolId,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async loginTeacher(dto: TeacherLoginDto) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { email: sanitizeEmail(dto.email) },
      include: { school: true },
    });

    if (!teacher) {
      throw new NotFoundException('Enseignant introuvable');
    }

    const validPassword = await compare(dto.password, teacher.passwordHash);
    if (!validPassword) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    const now = new Date();
    const licenseExpired = teacher.school.licenseExpiry.getTime() < now.getTime();
    const daysToExpiry = Math.ceil(
      (teacher.school.licenseExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (teacher.school.licenseExpiry.getTime() < now.getTime() - 365 * 24 * 60 * 60 * 1000) {
      throw new ForbiddenException('Licence expiree depuis trop longtemps');
    }

    const tokens = await this.generateTeacherTokens(teacher.id, teacher.email);
    await this.prisma.teacher.update({
      where: { id: teacher.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      teacher: {
        id: teacher.id,
        email: teacher.email,
        firstName: teacher.firstName,
        lastName: teacher.lastName,
        schoolId: teacher.schoolId,
      },
      license: {
        type: teacher.school.licenseType,
        expiry: teacher.school.licenseExpiry,
        expired: licenseExpired,
        expiringSoon: daysToExpiry <= 30,
        mode: licenseExpired ? 'readonly' : 'full',
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async refresh(refreshToken: string) {
    const normalizedRefreshToken = sanitizeText(refreshToken);

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(normalizedRefreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      if (payload.role === 'teacher') {
        const teacher = await this.prisma.teacher.findUnique({
          where: { id: payload.sub },
        });

        if (!teacher || teacher.refreshToken !== normalizedRefreshToken) {
          throw new UnauthorizedException('Refresh token invalide');
        }

        const tokens = await this.generateTeacherTokens(teacher.id, teacher.email);
        await this.prisma.teacher.update({
          where: { id: teacher.id },
          data: { refreshToken: tokens.refreshToken },
        });

        return tokens;
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || user.refreshToken !== normalizedRefreshToken) {
        throw new UnauthorizedException('Refresh token invalide');
      }

      const tokens = await this.generateTokens(user.id, user.username);
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      return tokens;
    } catch {
      throw new UnauthorizedException('Refresh token invalide');
    }
  }

  async parentConsent(userId: string, consentToken: string) {
    const normalizedUserId = sanitizeText(userId);
    const normalizedConsentToken = sanitizeText(consentToken);

    const user = await this.prisma.user.findUnique({
      where: { id: normalizedUserId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    if (!user.parentEmail) {
      throw new BadRequestException('Aucun email parent configure pour ce compte');
    }

    if (!user.consentTokenExpiresAt || user.consentTokenExpiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Lien de consentement expire');
    }

    try {
      const payload = await this.jwtService.verifyAsync<ConsentTokenPayload>(
        normalizedConsentToken,
        {
          secret: this.getParentConsentSecret(),
        },
      );

      if (payload.intent !== 'parent-consent' || payload.sub !== normalizedUserId) {
        throw new UnauthorizedException('Token de consentement invalide');
      }

      if (sanitizeEmail(payload.parentEmail) !== sanitizeEmail(user.parentEmail)) {
        throw new UnauthorizedException('Token de consentement invalide');
      }
    } catch {
      throw new UnauthorizedException('Token de consentement invalide');
    }

    await this.prisma.user.update({
      where: { id: normalizedUserId },
      data: {
        parentConsent: true,
        consentRequestedAt: null,
        consentTokenExpiresAt: null,
      },
    });

    return {
      message: 'Consentement parental enregistre',
      limitedMode: false,
    };
  }

  async logoutAll(user: JwtPayload) {
    if (user.role === 'teacher') {
      await this.prisma.teacher.update({
        where: { id: user.sub },
        data: { refreshToken: null },
      });
      return { message: 'Toutes les sessions enseignant ont ete revoquees' };
    }

    await this.prisma.user.update({
      where: { id: user.sub },
      data: { refreshToken: null },
    });

    return { message: 'Toutes les sessions utilisateur ont ete revoquees' };
  }

  private buildConsentState(
    age: number | null | undefined,
    parentConsent: boolean,
    consentTokenExpiresAt: Date | null,
  ): ConsentState {
    const required = age !== null && age !== undefined && age < 13;
    return {
      required,
      granted: required ? parentConsent : true,
      expiresAt: consentTokenExpiresAt ? consentTokenExpiresAt.toISOString() : null,
    };
  }

  private getParentConsentSecret(): string {
    return (
      this.configService.get<string>('JWT_PARENT_CONSENT_SECRET') ??
      this.configService.get<string>('JWT_SECRET') ??
      'dev-secret-change-in-production'
    );
  }

  private async sendConsentEmail(userId: string, parentEmail: string, expiresAt: Date) {
    const consentToken = await this.jwtService.signAsync(
      {
        sub: userId,
        parentEmail,
        intent: 'parent-consent',
      } satisfies ConsentTokenPayload,
      {
        secret: this.getParentConsentSecret(),
        expiresIn: '72h',
      },
    );

    this.notificationsService.sendParentConsentEmail({
      userId,
      parentEmail,
      consentToken,
      expiresAt,
    });
  }

  private async generateTokens(userId: string, username: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, username },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, username },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async generateTeacherTokens(teacherId: string, email: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: teacherId, email, role: 'teacher' },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { sub: teacherId, email, role: 'teacher' },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken },
    });
  }
}
