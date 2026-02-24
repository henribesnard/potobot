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

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (existing) {
      throw new ConflictException("Ce nom d'utilisateur est deja pris");
    }

    if (dto.age !== undefined && dto.age < 13 && !dto.parentEmail) {
      throw new BadRequestException("L'email du parent est obligatoire pour les moins de 13 ans");
    }

    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        displayName: dto.displayName,
        age: dto.age,
        parentEmail: dto.parentEmail,
        ...(dto.avatarId !== undefined && { avatarId: dto.avatarId }),
        profile: {
          create: {
            ...(dto.potobotName !== undefined && { potobotName: dto.potobotName }),
            ...(dto.initialLevel !== undefined && { initialLevel: dto.initialLevel }),
          },
        },
      },
      include: { profile: true },
    });

    const tokens = await this.generateTokens(user.id, user.username);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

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
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const tokens = await this.generateTokens(user.id, user.username);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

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
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async registerTeacher(dto: TeacherRegisterDto) {
    const existing = await this.prisma.teacher.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('Cet email enseignant est deja utilise');
    }

    const school = await this.prisma.school.findUnique({
      where: { code: dto.schoolCode },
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
        email: dto.email.toLowerCase(),
        firstName: dto.firstName,
        lastName: dto.lastName,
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
      where: { email: dto.email.toLowerCase() },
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
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string; username: string }>(
        refreshToken,
        { secret: this.configService.get<string>('JWT_REFRESH_SECRET') },
      );

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || user.refreshToken !== refreshToken) {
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
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    // Validation simple du token de consentement (format: "consent-{userId}")
    if (consentToken !== `consent-${userId}`) {
      throw new UnauthorizedException('Token de consentement invalide');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { parentConsent: true },
    });

    return { message: 'Consentement parental enregistre' };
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
