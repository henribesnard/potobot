import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../app.module';
import { PrismaService } from '../database/prisma.service';

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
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
  progression: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
  },
  userAchievement: {
    findMany: jest.fn(),
    upsert: jest.fn(),
  },
  achievement: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  profile: {
    upsert: jest.fn(),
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
  class: {
    count: jest.fn(),
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    delete: jest.fn(),
  },
  studentClass: {
    create: jest.fn(),
    findFirst: jest.fn(),
    delete: jest.fn(),
  },
  classAssignment: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
  classSyncSession: {
    upsert: jest.fn(),
    findUnique: jest.fn(),
  },
  $connect: jest.fn(),
  $disconnect: jest.fn(),
  onModuleInit: jest.fn(),
  onModuleDestroy: jest.fn(),
};

describe('Auth rate limiting', () => {
  let app: INestApplication;
  let previousThrottleFlag: string | undefined;

  beforeAll(async () => {
    previousThrottleFlag = process.env.ENABLE_THROTTLE_TESTS;
    process.env.ENABLE_THROTTLE_TESTS = 'true';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    if (previousThrottleFlag === undefined) {
      delete process.env.ENABLE_THROTTLE_TESTS;
    } else {
      process.env.ENABLE_THROTTLE_TESTS = previousThrottleFlag;
    }
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      username: 'kid-1',
      displayName: 'Kid',
      avatarId: 'bolt',
      age: 10,
      level: 1,
      xp: 0,
      parentEmail: 'parent@example.com',
      parentConsent: false,
    });
    mockPrismaService.user.update.mockResolvedValue({});
  });

  // T-10.18
  it('T-10.18 bloque la 6e tentative de login en moins de 1 minute', async () => {
    const url = '/api/auth/login';
    const payload = { username: 'kid-1' };

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const response = await request(app.getHttpServer() as App)
        .post(url)
        .send(payload);
      expect(response.status).toBe(200);
    }

    const blockedResponse = await request(app.getHttpServer() as App)
      .post(url)
      .send(payload);
    expect(blockedResponse.status).toBe(429);
  });
});
