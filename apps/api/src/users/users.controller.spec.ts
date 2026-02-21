import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from '../app.module';
import { PrismaService } from '../database/prisma.service';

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
  progressions: [],
  achievements: [],
};

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    create: jest.fn(),
  },
  progression: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
  },
  userAchievement: {
    findMany: jest.fn(),
  },
  $connect: jest.fn(),
  $disconnect: jest.fn(),
  onModuleInit: jest.fn(),
  onModuleDestroy: jest.fn(),
};

describe('UsersController (integration)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    accessToken = await jwtService.signAsync(
      { sub: 'user-1', username: 'luna42' },
      { secret: 'dev-secret-change-in-production', expiresIn: '15m' },
    );
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // T-1.27 GET /api/users/me retourne le profil complet avec relations
  it('T-1.27 GET /api/users/me retourne le profil complet avec relations', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

    const response = await request(app.getHttpServer() as App)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    const body = response.body as Record<string, unknown>;
    expect(body.username).toBe('luna42');
    expect(body.profile).toBeDefined();
    expect(body.progressions).toBeDefined();
    expect(body.achievements).toBeDefined();
  });

  // T-1.28 PATCH /api/users/me met a jour et retourne le profil modifie
  it('T-1.28 PATCH /api/users/me met a jour et retourne le profil modifie', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
    mockPrismaService.user.update.mockResolvedValue({
      ...mockUser,
      displayName: 'Luna Star',
    });

    const response = await request(app.getHttpServer() as App)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ displayName: 'Luna Star' });

    expect(response.status).toBe(200);
    expect((response.body as { displayName: string }).displayName).toBe('Luna Star');
  });

  // T-1.29 DELETE /api/users/me retourne 204 et supprime les donnees
  it('T-1.29 DELETE /api/users/me retourne 204 et supprime les donnees', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
    mockPrismaService.user.delete.mockResolvedValue(mockUser);

    const response = await request(app.getHttpServer() as App)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(204);
    expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
      where: { id: 'user-1' },
    });
  });
});
