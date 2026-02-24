import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from './app.module';
import { PrismaService } from './database/prisma.service';
import { configureApp } from './bootstrap';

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

describe('Bootstrap security configuration', () => {
  let app: INestApplication;
  let previousCorsOrigins: string | undefined;

  beforeAll(async () => {
    previousCorsOrigins = process.env.CORS_ORIGINS;
    process.env.CORS_ORIGINS = 'http://localhost:3000';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    if (previousCorsOrigins === undefined) {
      delete process.env.CORS_ORIGINS;
    } else {
      process.env.CORS_ORIGINS = previousCorsOrigins;
    }
    await app.close();
  });

  // T-10.20
  it('T-10.20 les headers de securite principaux sont presents', async () => {
    const response = await request(app.getHttpServer() as App)
      .get('/api/health')
      .set('Origin', 'http://localhost:3000');

    expect(response.status).toBe(200);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['referrer-policy']).toBe('no-referrer');
    expect(response.headers['strict-transport-security']).toBeDefined();
    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
  });

  // T-10.26
  it('T-10.26 CORS rejette les origines non autorisees', async () => {
    const disallowed = await request(app.getHttpServer() as App)
      .options('/api/health')
      .set('Origin', 'https://evil.example.com')
      .set('Access-Control-Request-Method', 'GET');

    expect(disallowed.headers['access-control-allow-origin']).toBeUndefined();

    const allowed = await request(app.getHttpServer() as App)
      .options('/api/health')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'GET');

    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:3000');
  });
});
