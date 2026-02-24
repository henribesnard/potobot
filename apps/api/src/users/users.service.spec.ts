import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from './users.service';
import { PrismaService } from '../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

const mockUser = {
  id: 'user-1',
  username: 'luna42',
  displayName: 'Luna',
  avatarId: 'bolt',
  age: 8,
  level: 1,
  xp: 0,
  streakDays: 0,
  lastPlayedAt: null,
  parentEmail: null,
  parentConsent: false,
  refreshToken: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  profile: {
    id: 'profile-1',
    userId: 'user-1',
    potobotName: 'PotoBot',
    potobotSkinId: 'default',
    potobotHatId: null,
    potobotGlassesId: null,
    potobotAntennaId: null,
    potobotColorHex: '#7C3AED',
    initialLevel: 'beginner',
  },
  progressions: [{ status: 'completed' }],
  achievements: [],
};

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  progression: {
    findMany: jest.fn(),
  },
  userAchievement: {
    findMany: jest.fn(),
  },
  anonymizedDeletion: {
    create: jest.fn(),
  },
  voiceRecording: {
    findMany: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
};

const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'JWT_SECRET') return 'dev-secret-change-in-production';
    return undefined;
  }),
};

const mockNotificationsService = {
  sendDeletionConfirmationEmail: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: NotificationsService, useValue: mockNotificationsService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  // T-1.10 UserService.getMe() retourne le profil complet avec la progression
  it('T-1.10 getMe() retourne le profil complet avec la progression', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

    const result = await service.getMe('user-1');

    expect(result).toEqual(
      expect.objectContaining({
        id: 'user-1',
        username: 'luna42',
        limitedMode: true,
      }),
    );
    expect((result as Record<string, unknown>).refreshToken).toBeUndefined();
    expect(result.profile).toBeDefined();
    expect(result.progressions).toBeDefined();
    expect(result.achievements).toBeDefined();
    expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      include: {
        profile: true,
        progressions: true,
        achievements: { include: { achievement: true } },
      },
    });
  });

  // T-1.11 UserService.updateMe() met a jour uniquement les champs fournis
  it('T-1.11 updateMe() met a jour uniquement les champs fournis', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
    const updatedUser = { ...mockUser, displayName: 'Luna Star' };
    mockPrismaService.user.update.mockResolvedValue(updatedUser);

    const result = await service.updateMe('user-1', { displayName: 'Luna Star' });

    expect(result.displayName).toBe('Luna Star');
    expect((result as Record<string, unknown>).refreshToken).toBeUndefined();
    expect(mockPrismaService.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { displayName: 'Luna Star' },
      include: { profile: true },
    });
  });

  // T-1.12 UserService.deleteMe() supprime le user et toutes les donnees associees
  it('T-1.12 deleteMe() supprime le user et toutes les donnees associees', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
    mockPrismaService.anonymizedDeletion.create.mockResolvedValue({
      id: 'anon-1',
    });
    mockPrismaService.user.delete.mockResolvedValue(mockUser);

    await service.deleteMe('user-1');

    expect(mockPrismaService.anonymizedDeletion.create).toHaveBeenCalledWith({
      data: {
        age: 8,
        level: 1,
        xp: 0,
        completedMissions: 1,
      },
    });
    expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
      where: { id: 'user-1' },
    });
  });

  it('getMe() lance NotFoundException si utilisateur inconnu', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(null);

    await expect(service.getMe('unknown')).rejects.toThrow(NotFoundException);
  });
});
