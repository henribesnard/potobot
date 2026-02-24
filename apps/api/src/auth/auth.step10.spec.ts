import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { PrismaService } from '../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  teacher: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  school: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockJwtService = {
  signAsync: jest.fn(),
  verifyAsync: jest.fn(),
};

const mockConfigService = {
  get: jest.fn((key: string) => {
    const values: Record<string, string> = {
      JWT_SECRET: 'test-jwt-secret',
      JWT_REFRESH_SECRET: 'test-jwt-refresh-secret',
      JWT_PARENT_CONSENT_SECRET: 'test-jwt-parent-consent-secret',
    };
    return values[key];
  }),
};

const mockNotificationsService = {
  sendParentConsentEmail: jest.fn(),
  sendDeletionConfirmationEmail: jest.fn(),
};

describe('AuthService step 10', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: NotificationsService, useValue: mockNotificationsService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
    mockNotificationsService.sendParentConsentEmail.mockResolvedValue({ queued: true });
    mockPrismaService.user.update.mockResolvedValue(undefined);
  });

  // T-10.1 + T-10.3
  it('T-10.1/T-10.3 register envoie un email de consentement et active le mode limite', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(null);
    mockPrismaService.user.create.mockResolvedValue({
      id: 'user-1',
      username: 'kid-1',
      displayName: 'Kid',
      avatarId: 'bolt',
      age: 10,
      level: 1,
      xp: 0,
      parentEmail: 'parent@example.com',
      parentConsent: false,
      consentTokenExpiresAt: new Date(Date.now() + 60_000),
      profile: { id: 'profile-1' },
    });

    mockJwtService.signAsync
      .mockResolvedValueOnce('consent-token')
      .mockResolvedValueOnce('access-token')
      .mockResolvedValueOnce('refresh-token');

    const result = await service.register({
      username: 'kid-1',
      displayName: 'Kid',
      age: 10,
      parentEmail: 'parent@example.com',
    });

    expect(mockNotificationsService.sendParentConsentEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        parentEmail: 'parent@example.com',
        userId: 'user-1',
        consentToken: 'consent-token',
      }),
    );
    expect(result.limitedMode).toBe(true);
    expect(result.consent).toEqual(
      expect.objectContaining({
        required: true,
        granted: false,
      }),
    );
  });

  // T-10.2
  it('T-10.2 parentConsent rejette un lien de consentement expire (>72h)', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      parentEmail: 'parent@example.com',
      consentTokenExpiresAt: new Date(Date.now() - 1_000),
    });

    await expect(service.parentConsent('user-1', 'expired-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  // T-10.17
  it("T-10.17 refresh token rotation invalide l'ancien token", async () => {
    mockJwtService.verifyAsync.mockResolvedValue({
      sub: 'user-1',
      username: 'kid-1',
    });

    mockPrismaService.user.findUnique
      .mockResolvedValueOnce({
        id: 'user-1',
        username: 'kid-1',
        refreshToken: 'old-refresh-token',
      })
      .mockResolvedValueOnce({
        id: 'user-1',
        username: 'kid-1',
        refreshToken: 'new-refresh-token',
      });

    mockJwtService.signAsync
      .mockResolvedValueOnce('new-access-token')
      .mockResolvedValueOnce('new-refresh-token');

    const firstRefresh = await service.refresh('old-refresh-token');
    expect(firstRefresh).toEqual({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    await expect(service.refresh('old-refresh-token')).rejects.toThrow(UnauthorizedException);
  });
});
