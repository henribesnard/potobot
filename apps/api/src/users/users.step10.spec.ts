import { Test, TestingModule } from '@nestjs/testing';
import JSZip from 'jszip';
import { ConfigService } from '@nestjs/config';
import { UsersService } from './users.service';
import { PrismaService } from '../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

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
  voiceRecording: {
    findMany: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  anonymizedDeletion: {
    create: jest.fn(),
  },
};

const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'JWT_SECRET') return 'dev-secret-change-in-production';
    if (key === 'VOICE_ENCRYPTION_KEY') return undefined;
    return undefined;
  }),
};

const mockNotificationsService = {
  sendDeletionConfirmationEmail: jest.fn(),
};

describe('UsersService step 10', () => {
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

  // T-10.4 + T-10.5
  it('T-10.4/T-10.5 deleteMe supprime les donnees personnelles et conserve une trace anonymisee', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      displayName: 'Luna',
      age: 9,
      level: 3,
      xp: 480,
      parentEmail: 'parent@example.com',
      progressions: [{ status: 'completed' }, { status: 'completed' }, { status: 'in_progress' }],
    });
    mockPrismaService.anonymizedDeletion.create.mockResolvedValue({ id: 'anon-1' });
    mockPrismaService.user.delete.mockResolvedValue({ id: 'user-1' });

    await service.deleteMe('user-1');

    expect(mockPrismaService.anonymizedDeletion.create).toHaveBeenCalledWith({
      data: {
        age: 9,
        level: 3,
        xp: 480,
        completedMissions: 2,
      },
    });
    expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
      where: { id: 'user-1' },
    });
  });

  // T-10.6 + T-10.7
  it('T-10.6/T-10.7 exportMe retourne un ZIP valide contenant un JSON lisible', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      username: 'luna42',
      displayName: 'Luna',
      avatarId: 'bolt',
      age: 10,
      level: 5,
      xp: 1200,
      parentEmail: 'parent@example.com',
      parentConsent: false,
      refreshToken: 'should-not-leak',
      profile: { id: 'profile-1', potobotName: 'Bolt' },
      progressions: [{ galaxyId: 1, planetId: 1, missionId: 1, status: 'completed' }],
      achievements: [],
      studentClasses: [],
    });

    mockPrismaService.voiceRecording.findMany.mockResolvedValue([
      {
        id: 'vr-1',
        confirmed: true,
        createdAt: new Date('2026-02-20T10:00:00.000Z'),
      },
    ]);

    const zipBuffer = await service.exportMe('user-1');
    expect(zipBuffer.subarray(0, 2).toString()).toBe('PK');

    const zip = await JSZip.loadAsync(zipBuffer);
    const jsonFile = zip.file('data/personal-data.json');
    expect(jsonFile).toBeDefined();

    const jsonContent = await jsonFile!.async('string');
    const parsed = JSON.parse(jsonContent) as {
      user: { username: string; limitedMode: boolean; refreshToken?: string };
      voiceRecordings: Array<{ id: string }>;
    };

    expect(parsed.user.username).toBe('luna42');
    expect(parsed.user.limitedMode).toBe(true);
    expect(parsed.user.refreshToken).toBeUndefined();
    expect(parsed.voiceRecordings[0]?.id).toBe('vr-1');
  });

  // T-10.9
  it('T-10.9 createVoiceRecording chiffre les donnees au repos (AES-256)', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({ id: 'user-1' });
    mockPrismaService.voiceRecording.create.mockResolvedValue({
      id: 'vr-1',
      confirmed: false,
      createdAt: new Date('2026-02-24T10:00:00.000Z'),
    });

    await service.createVoiceRecording('user-1', 'voice payload plain text', false);

    const createCall = mockPrismaService.voiceRecording.create.mock.calls.at(0) as
      | [{ data: { encryptedBlob: string } }]
      | undefined;
    expect(createCall).toBeDefined();
    const encryptedBlob = createCall?.[0].data.encryptedBlob ?? '';
    expect(encryptedBlob.startsWith('v1.')).toBe(true);
    expect(encryptedBlob).not.toContain('voice payload plain text');
  });

  // T-10.10
  it('T-10.10 purge automatiquement les enregistrements non confirmes apres 90 jours', async () => {
    mockPrismaService.voiceRecording.deleteMany.mockResolvedValue({ count: 2 });

    await service.purgeExpiredUnconfirmedVoiceRecordings();

    const deleteCall = mockPrismaService.voiceRecording.deleteMany.mock.calls.at(0) as
      | [{ where: { confirmed: boolean; createdAt: { lt: Date } } }]
      | undefined;
    expect(deleteCall).toBeDefined();
    const whereClause = deleteCall?.[0].where;
    expect(whereClause?.confirmed).toBe(false);
    expect(whereClause?.createdAt.lt).toBeInstanceOf(Date);
  });
});
