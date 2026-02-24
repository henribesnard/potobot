import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { hash } from 'bcryptjs';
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
  $connect: jest.fn(),
  $disconnect: jest.fn(),
  onModuleInit: jest.fn(),
  onModuleDestroy: jest.fn(),
};

describe('Auth teacher endpoints', () => {
  let app: INestApplication;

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
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // T-9.7 POST /api/auth/teacher/register cree un compte enseignant
  it('T-9.7 POST /api/auth/teacher/register cree un compte enseignant', async () => {
    mockPrismaService.teacher.findUnique.mockResolvedValue(null);
    mockPrismaService.school.findUnique.mockResolvedValue({
      id: 'school-1',
      code: 'ECOLE-DEMO',
      activationUsed: false,
    });
    mockPrismaService.teacher.create.mockResolvedValue({
      id: 'teacher-1',
      email: 'teacher@ecole.fr',
      firstName: 'Marie',
      lastName: 'Dupont',
      schoolId: 'school-1',
      school: { id: 'school-1' },
    });
    mockPrismaService.teacher.update.mockResolvedValue({});
    mockPrismaService.school.update.mockResolvedValue({});

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/teacher/register')
      .send({
        email: 'teacher@ecole.fr',
        password: 'SuperSecret123!',
        firstName: 'Marie',
        lastName: 'Dupont',
        schoolCode: 'ECOLE-DEMO',
      });

    expect(response.status).toBe(201);
    expect((response.body as { teacher: { id: string } }).teacher.id).toBe('teacher-1');
    expect((response.body as { accessToken?: string }).accessToken).toBeDefined();
  });

  // T-9.8 POST /api/auth/teacher/register rejette un code ecole invalide
  it('T-9.8 POST /api/auth/teacher/register rejette un code ecole invalide', async () => {
    mockPrismaService.teacher.findUnique.mockResolvedValue(null);
    mockPrismaService.school.findUnique.mockResolvedValue(null);

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/teacher/register')
      .send({
        email: 'teacher@ecole.fr',
        password: 'SuperSecret123!',
        firstName: 'Marie',
        lastName: 'Dupont',
        schoolCode: 'INVALID',
      });

    expect(response.status).toBe(400);
  });

  // T-9.9 POST /api/auth/teacher/login retourne un token teacher
  it('T-9.9 POST /api/auth/teacher/login retourne un token teacher', async () => {
    const passwordHash = await hash('SuperSecret123!', 12);
    mockPrismaService.teacher.findUnique.mockResolvedValue({
      id: 'teacher-1',
      email: 'teacher@ecole.fr',
      firstName: 'Marie',
      lastName: 'Dupont',
      schoolId: 'school-1',
      passwordHash,
      school: {
        id: 'school-1',
        licenseType: 'school',
        licenseExpiry: new Date('2027-12-31T00:00:00.000Z'),
      },
    });
    mockPrismaService.teacher.update.mockResolvedValue({});

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/teacher/login')
      .send({
        email: 'teacher@ecole.fr',
        password: 'SuperSecret123!',
      });

    expect(response.status).toBe(200);
    expect((response.body as { accessToken?: string }).accessToken).toBeDefined();
    expect((response.body as { license?: { type: string } }).license?.type).toBe('school');
  });

  // T-9.42 Un code ecole ne peut pas etre utilise deux fois
  it('T-9.42 register rejette un code ecole deja utilise', async () => {
    mockPrismaService.teacher.findUnique.mockResolvedValue(null);
    mockPrismaService.school.findUnique.mockResolvedValue({
      id: 'school-1',
      code: 'ECOLE-DEMO',
      activationUsed: true,
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/teacher/register')
      .send({
        email: 'teacher2@ecole.fr',
        password: 'SuperSecret123!',
        firstName: 'Nina',
        lastName: 'Lopez',
        schoolCode: 'ECOLE-DEMO',
      });

    expect(response.status).toBe(409);
  });
});
