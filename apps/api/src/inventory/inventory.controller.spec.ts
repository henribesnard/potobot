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
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  profile: {
    upsert: jest.fn(),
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

function buildUser() {
  return {
    id: 'user-1',
    level: 6,
    streakDays: 3,
    profile: {
      potobotHatId: null,
      potobotGlassesId: null,
      potobotAntennaId: null,
      potobotColorHex: '#7C3AED',
      potobotExpressionId: null,
      potobotDanceId: null,
      potobotBackgroundId: null,
    },
    achievements: [],
    progressions: [
      { galaxyId: 1, planetId: 11, missionId: 1, status: 'completed' },
      { galaxyId: 1, planetId: 11, missionId: 2, status: 'completed' },
      { galaxyId: 1, planetId: 11, missionId: 3, status: 'completed' },
      { galaxyId: 1, planetId: 11, missionId: 4, status: 'completed' },
    ],
  };
}

describe('InventoryController (integration)', () => {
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

  it("T-8.26 GET /api/inventory charge les items debloques depuis l'API", async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(buildUser());

    const response = await request(app.getHttpServer() as App)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    const body = response.body as { items: Array<{ id: string; unlocked: boolean }> };
    const hat = body.items.find((item) => item.id === 'hat-cap');
    expect(hat?.unlocked).toBe(true);
  });

  it("T-8.31 POST /api/inventory/equip persiste l'equipement", async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(buildUser());
    mockPrismaService.profile.upsert.mockResolvedValue({
      potobotHatId: 'hat-cap',
      potobotGlassesId: null,
      potobotAntennaId: null,
      potobotColorHex: '#7C3AED',
      potobotExpressionId: null,
      potobotDanceId: null,
      potobotBackgroundId: null,
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/inventory/equip')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ itemId: 'hat-cap' });

    expect(response.status).toBe(201);
    expect((response.body as { equipped: { hat: string } }).equipped.hat).toBe('hat-cap');
  });
});
