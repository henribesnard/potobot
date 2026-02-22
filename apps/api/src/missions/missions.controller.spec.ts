import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../app.module';
import { PrismaService } from '../database/prisma.service';

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
  progression: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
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

describe('MissionsController (integration)', () => {
  let app: INestApplication;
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

    const jwtService = moduleFixture.get<JwtService>(JwtService);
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

    mockPrismaService.progression.upsert.mockResolvedValue({
      id: 'prog-1',
      userId: 'user-1',
      galaxyId: 1,
      planetId: 11,
      missionId: 1,
      status: 'in_progress',
      score: 0,
      starsEarned: 0,
      attempts: 1,
    });

    mockPrismaService.progression.findUnique.mockResolvedValue({
      id: 'prog-1',
      userId: 'user-1',
      status: 'in_progress',
    });

    mockPrismaService.progression.update.mockResolvedValue({
      id: 'prog-1',
      userId: 'user-1',
      galaxyId: 1,
      planetId: 11,
      missionId: 1,
      status: 'completed',
      score: 95,
      starsEarned: 3,
      attempts: 1,
      completedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 100,
      level: 1,
      streakDays: 1,
      lastPlayedAt: null,
    });

    mockPrismaService.user.update.mockResolvedValue({});
  });

  it('GET /api/missions/:galaxyId/:planetId/:missionId retourne une mission', async () => {
    const response = await request(app.getHttpServer() as App)
      .get('/api/missions/1/11/1')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect((response.body as { id: string }).id).toBe('g1-p11-m1');
  });

  // T-5.70 POST /api/missions/submit retourne le score et les etoiles
  it('T-5.70 POST /api/missions/submit retourne score et etoiles', async () => {
    const response = await request(app.getHttpServer() as App)
      .post('/api/missions/submit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        galaxyId: 1,
        planetId: 11,
        missionId: 1,
        solution: {
          sequence: ['wake_up', 'wash', 'eat', 'dress', 'brush_teeth'],
        },
        timeSpent: 60,
        hintsUsed: 0,
      });

    expect(response.status).toBe(201);
    const body = response.body as { success: boolean; score: { score: number; stars: number } };
    expect(body.success).toBe(true);
    expect(body.score.score).toBeGreaterThan(0);
    expect(body.score.stars).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/missions/leaderboard/:missionId retourne un leaderboard', async () => {
    const response = await request(app.getHttpServer() as App)
      .get('/api/missions/leaderboard/1-11-1')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect((response.body as { entries: unknown[] }).entries).toEqual([]);
  });

  it('les endpoints missions exigent un token', async () => {
    const response = await request(app.getHttpServer() as App).get('/api/missions/1/11/1');
    expect(response.status).toBe(401);
  });
});
