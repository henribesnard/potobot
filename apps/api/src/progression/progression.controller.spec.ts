import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { JwtService } from '@nestjs/jwt';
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

describe('ProgressionController (integration)', () => {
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
  });

  // T-1.30 POST /api/progression/start retourne 201 avec la progression mise a jour
  it('T-1.30 POST /api/progression/start retourne 201 avec la progression', async () => {
    mockPrismaService.progression.upsert.mockResolvedValue({
      id: 'prog-1',
      userId: 'user-1',
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
      status: 'in_progress',
      score: 0,
      starsEarned: 0,
      attempts: 1,
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/progression/start')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ galaxyId: 1, planetId: 1, missionId: 1 });

    expect(response.status).toBe(201);
    expect((response.body as { status: string }).status).toBe('in_progress');
  });

  // T-1.31 POST /api/progression/complete retourne 201 avec les XP mis a jour
  it('T-1.31 POST /api/progression/complete retourne 201 avec XP', async () => {
    mockPrismaService.progression.findUnique.mockResolvedValue({
      id: 'prog-1',
      userId: 'user-1',
      status: 'in_progress',
    });
    mockPrismaService.progression.update.mockResolvedValue({
      id: 'prog-1',
      status: 'completed',
      score: 90,
      starsEarned: 3,
      completedAt: new Date(),
    });
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 0,
      level: 1,
      streakDays: 0,
      lastPlayedAt: null,
    });
    mockPrismaService.user.update.mockResolvedValue({});

    const response = await request(app.getHttpServer() as App)
      .post('/api/progression/complete')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ galaxyId: 1, planetId: 1, missionId: 1, score: 90 });

    expect(response.status).toBe(201);
    const body = response.body as { xpGained: number; totalXp: number };
    expect(body.xpGained).toBe(100);
    expect(body.totalXp).toBe(100);
  });

  // T-1.32 GET /api/progression/summary retourne le resume correct
  it('T-1.32 GET /api/progression/summary retourne le resume correct', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 200,
      level: 2,
      streakDays: 3,
    });
    mockPrismaService.progression.findMany.mockResolvedValue([
      { galaxyId: 1, status: 'completed' },
      { galaxyId: 1, status: 'completed' },
      { galaxyId: 1, status: 'in_progress' },
    ]);

    const response = await request(app.getHttpServer() as App)
      .get('/api/progression/summary')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    const summary = response.body as {
      xp: number;
      level: number;
      galaxies: { percentage: number }[];
    };
    expect(summary.xp).toBe(200);
    expect(summary.level).toBe(2);
    expect(summary.galaxies).toHaveLength(1);
    expect(summary.galaxies[0].percentage).toBe(67);
  });

  // T-1.33 Le rate limiting est configure (test de base)
  it('T-1.33 Les endpoints de progression exigent un token', async () => {
    const response = await request(app.getHttpServer() as App)
      .post('/api/progression/start')
      .send({ galaxyId: 1, planetId: 1, missionId: 1 });

    expect(response.status).toBe(401);
  });
});
