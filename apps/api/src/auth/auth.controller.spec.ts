import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from '../app.module';
import { PrismaService } from '../database/prisma.service';

// ---------------------------------------------------------------------------
// Mock PrismaService – replaces the real Prisma client so no DB is needed.
// ---------------------------------------------------------------------------
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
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
  },
  $connect: jest.fn(),
  $disconnect: jest.fn(),
  onModuleInit: jest.fn(),
  onModuleDestroy: jest.fn(),
};

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------
const fakeUserId = 'user-uuid-1234';

const fakeUser = {
  id: fakeUserId,
  username: 'luna42',
  displayName: 'Luna',
  avatarId: null,
  age: 10,
  level: 1,
  xp: 0,
  parentEmail: null,
  parentConsent: false,
  refreshToken: null,
  streakDays: 0,
  lastPlayedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  profile: { id: 'profile-1', userId: fakeUserId },
};

describe('AuthController (integration)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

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
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // -----------------------------------------------------------------------
  // POST /api/auth/register
  // -----------------------------------------------------------------------

  // T-1.20
  it('T-1.20 POST /api/auth/register returns 201 with a token', async () => {
    mockPrismaService.user.findUnique.mockResolvedValueOnce(null);
    mockPrismaService.user.create.mockResolvedValueOnce(fakeUser);
    mockPrismaService.user.update.mockResolvedValueOnce(fakeUser);

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/register')
      .send({ username: 'luna42', displayName: 'Luna' });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('refreshToken');
    const body = response.body as {
      user: { username: string };
      accessToken: string;
      refreshToken: string;
    };
    expect(body.user.username).toBe('luna42');
    expect(typeof body.accessToken).toBe('string');
    expect(typeof body.refreshToken).toBe('string');
  });

  // T-1.21
  it('T-1.21 POST /api/auth/register returns 400 if body is invalid (empty body)', async () => {
    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/register')
      .send({});

    expect(response.status).toBe(400);
  });

  // T-1.22
  it('T-1.22 POST /api/auth/register returns 409 if username is duplicate', async () => {
    mockPrismaService.user.findUnique.mockResolvedValueOnce(fakeUser);

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/register')
      .send({ username: 'luna42', displayName: 'Luna' });

    expect(response.status).toBe(409);
  });

  // -----------------------------------------------------------------------
  // POST /api/auth/login
  // -----------------------------------------------------------------------

  // T-1.23
  it('T-1.23 POST /api/auth/login returns 200 with the profile', async () => {
    mockPrismaService.user.findUnique.mockResolvedValueOnce(fakeUser);
    mockPrismaService.user.update.mockResolvedValueOnce(fakeUser);

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/login')
      .send({ username: 'luna42' });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('refreshToken');
    const body = response.body as { user: { username: string } };
    expect(body.user.username).toBe('luna42');
  });

  // T-1.24
  it('T-1.24 POST /api/auth/login returns 404 if user unknown', async () => {
    mockPrismaService.user.findUnique.mockResolvedValueOnce(null);

    const response = await request(app.getHttpServer() as App)
      .post('/api/auth/login')
      .send({ username: 'unknown' });

    expect(response.status).toBe(404);
  });

  // -----------------------------------------------------------------------
  // GET /api/users/me
  // -----------------------------------------------------------------------

  // T-1.25
  it('T-1.25 GET /api/users/me returns 401 without token', async () => {
    const response = await request(app.getHttpServer() as App).get('/api/users/me');

    expect(response.status).toBe(401);
  });

  // T-1.26
  it('T-1.26 GET /api/users/me returns 200 with a valid token', async () => {
    // Generate a valid access token via the real JwtService
    const accessToken = await jwtService.signAsync(
      { sub: fakeUserId, username: 'luna42' },
      { secret: process.env.JWT_SECRET || 'change-me-in-production', expiresIn: '15m' },
    );

    // The AuthGuard will verify the token; then UsersService.getMe will
    // call prisma.user.findUnique to load the full user.
    mockPrismaService.user.findUnique.mockResolvedValueOnce({
      ...fakeUser,
      progressions: [],
      achievements: [],
    });

    const response = await request(app.getHttpServer() as App)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('username', 'luna42');
  });
});
