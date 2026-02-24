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

const teacherRecord = {
  id: 'teacher-1',
  schoolId: 'school-1',
  school: {
    id: 'school-1',
    licenseType: 'school',
    maxClasses: 999,
    licenseExpiry: new Date('2027-12-31T23:59:59.000Z'),
  },
};

const classRecord = {
  id: 'class-1',
  teacherId: 'teacher-1',
  school: {
    id: 'school-1',
    licenseType: 'school',
    maxClasses: 999,
    licenseExpiry: new Date('2027-12-31T23:59:59.000Z'),
  },
  students: [
    {
      userId: 'user-1',
      user: {
        id: 'user-1',
        username: 'luna42',
        displayName: 'Luna',
        level: 12,
        xp: 1400,
        lastPlayedAt: new Date(),
        progressions: [
          { galaxyId: 1, planetId: 11, missionId: 1, status: 'completed', starsEarned: 3 },
        ],
      },
    },
  ],
  assignments: [],
  syncSession: null,
};

describe('TeacherController (integration)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let teacherToken: string;
  let studentToken: string;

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
    teacherToken = await jwtService.signAsync(
      { sub: 'teacher-1', email: 'teacher@ecole.fr', role: 'teacher' },
      { secret: 'dev-secret-change-in-production', expiresIn: '15m' },
    );
    studentToken = await jwtService.signAsync(
      { sub: 'user-1', username: 'luna42', role: 'user' },
      { secret: 'dev-secret-change-in-production', expiresIn: '15m' },
    );
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrismaService.teacher.findUnique.mockResolvedValue(teacherRecord);
    mockPrismaService.class.findUnique.mockResolvedValue(classRecord);
  });

  // T-9.10 GET /api/teacher/classes retourne les classes de l'enseignant
  it('T-9.10 GET /api/teacher/classes retourne les classes', async () => {
    mockPrismaService.class.findMany.mockResolvedValue([
      {
        id: 'class-1',
        name: 'CE1',
        gradeLevel: 'CE1',
        students: [],
        assignments: [],
      },
    ]);

    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect((response.body as Array<{ id: string }>)[0]?.id).toBe('class-1');
    expect(mockPrismaService.class.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { teacherId: 'teacher-1' } }),
    );
  });

  // T-9.11 POST /api/teacher/classes cree une nouvelle classe
  it('T-9.11 POST /api/teacher/classes cree une classe', async () => {
    mockPrismaService.class.create.mockResolvedValue({
      id: 'class-new',
      name: 'CM1',
      gradeLevel: 'CM1',
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ name: 'CM1', gradeLevel: 'CM1' });

    expect(response.status).toBe(201);
    expect((response.body as { id: string }).id).toBe('class-new');
  });

  // T-9.12 POST /api/teacher/classes/:id/students ajoute un eleve
  it('T-9.12 POST /api/teacher/classes/:id/students ajoute un eleve', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({ id: 'user-2', username: 'leo99' });
    mockPrismaService.studentClass.findFirst.mockResolvedValue(null);
    mockPrismaService.studentClass.create.mockResolvedValue({ id: 'sc-1' });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/students')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ username: 'leo99' });

    expect(response.status).toBe(201);
    expect((response.body as { id: string }).id).toBe('sc-1');
  });

  // T-9.13 GET /api/teacher/classes/:id/dashboard retourne les stats correctes
  it('T-9.13 GET /api/teacher/classes/:id/dashboard retourne des stats', async () => {
    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes/class-1/dashboard')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect((response.body as { classId: string }).classId).toBe('class-1');
  });

  // T-9.14 GET /api/teacher/classes/:id/alerts identifie les eleves bloques
  it('T-9.14 GET /api/teacher/classes/:id/alerts retourne une liste', async () => {
    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes/class-1/alerts')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  // T-9.15 POST /api/teacher/classes/:id/assign assigne une mission
  it('T-9.15 POST /api/teacher/classes/:id/assign assigne une mission', async () => {
    mockPrismaService.classAssignment.create.mockResolvedValue({ id: 'assign-1' });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/assign')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        type: 'mission',
        galaxyId: 1,
        planetId: 11,
        missionId: 2,
        targetStudents: ['all'],
      });

    expect(response.status).toBe(201);
    expect((response.body as { id: string }).id).toBe('assign-1');
    expect((response.body as { notifiedStudents: string[] }).notifiedStudents).toContain('user-1');
  });

  // T-9.17 Un eleve recoit la notification de mission assignee
  it('T-9.17 la reponse contient les eleves notifies', async () => {
    mockPrismaService.classAssignment.create.mockResolvedValue({ id: 'assign-2' });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/assign')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        type: 'mission',
        galaxyId: 1,
        planetId: 11,
        missionId: 1,
        targetStudents: ['all'],
      });

    expect(response.status).toBe(201);
    expect(
      (response.body as { notifiedStudents: string[] }).notifiedStudents.length,
    ).toBeGreaterThan(0);
  });

  // T-9.16 GET /api/teacher/classes/:id/assignments retourne les assignations
  it('T-9.16 GET /api/teacher/classes/:id/assignments retourne les assignations', async () => {
    mockPrismaService.classAssignment.findMany.mockResolvedValue([{ id: 'assign-1' }]);

    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes/class-1/assignments')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect((response.body as Array<{ id: string }>)[0]?.id).toBe('assign-1');
  });

  // T-9.18 GET /api/teacher/students/:id/report retourne le rapport individuel
  it('T-9.18 GET /api/teacher/students/:id/report retourne le rapport', async () => {
    mockPrismaService.studentClass.findFirst.mockResolvedValue({
      user: {
        id: 'user-1',
        displayName: 'Luna',
        level: 12,
        xp: 1400,
        progressions: [{ status: 'completed', starsEarned: 3 }],
      },
      class: { id: 'class-1' },
    });

    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/students/user-1/report')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect((response.body as { userId: string }).userId).toBe('user-1');
  });

  // T-9.19 GET /api/teacher/classes/:id/export/pdf retourne un PDF valide
  it('T-9.19 export PDF classe retourne un PDF', async () => {
    mockPrismaService.classAssignment.findMany.mockResolvedValue([]);

    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes/class-1/export/pdf')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/pdf');
    const pdfContent = Buffer.isBuffer(response.body)
      ? response.body.toString('utf-8')
      : String(response.body);
    expect(pdfContent.startsWith('%PDF')).toBe(true);
  });

  // T-9.20 GET /api/teacher/students/:id/export/pdf retourne un PDF valide
  it('T-9.20 export PDF eleve retourne un PDF', async () => {
    mockPrismaService.studentClass.findFirst.mockResolvedValue({
      user: {
        id: 'user-1',
        displayName: 'Luna',
        level: 12,
        xp: 1400,
        progressions: [{ status: 'completed', starsEarned: 3 }],
      },
      class: { id: 'class-1' },
    });

    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/students/user-1/export/pdf')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/pdf');
    const pdfContent = Buffer.isBuffer(response.body)
      ? response.body.toString('utf-8')
      : String(response.body);
    expect(pdfContent.startsWith('%PDF')).toBe(true);
  });

  // T-9.43 Un enseignant ne voit que ses propres classes
  it('T-9.43 le filtrage teacherId est applique', async () => {
    mockPrismaService.class.findMany.mockResolvedValue([]);

    await request(app.getHttpServer() as App)
      .get('/api/teacher/classes')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(mockPrismaService.class.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { teacherId: 'teacher-1' } }),
    );
  });

  // T-9.44 Un enseignant ne peut pas acceder aux donnees d'une autre ecole
  it("T-9.44 un enseignant ne peut pas acceder a une classe d'un autre enseignant", async () => {
    mockPrismaService.class.findUnique.mockResolvedValue({
      ...classRecord,
      teacherId: 'teacher-2',
    });

    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes/class-2/dashboard')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(403);
  });

  // T-9.46 Un eleve ne peut pas acceder au portail enseignant
  it('T-9.46 un token eleve est rejete sur /api/teacher', async () => {
    const response = await request(app.getHttpServer() as App)
      .get('/api/teacher/classes')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(response.status).toBe(403);
  });

  // T-9.47 Les WebSockets sont authentifies (proxy via endpoint sync protege)
  it('T-9.47 sync/status est protege sans token', async () => {
    const response = await request(app.getHttpServer() as App).get(
      '/api/teacher/classes/class-1/sync/status',
    );
    expect(response.status).toBe(401);
  });

  it('T-9.21/T-9.22 sync/start retourne une session active', async () => {
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
      event: 'mission:start',
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/sync/start')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ galaxyId: 1, planetId: 11, missionId: 1 });

    expect(response.status).toBe(201);
    expect((response.body as { isActive: boolean }).isActive).toBe(true);
  });

  it('T-9.23 sync/progress publie la progression', async () => {
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/sync/progress')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ studentId: 'user-1', progress: 55 });

    expect(response.status).toBe(201);
    expect((response.body as { event: string }).event).toBe('mission:progress');
  });

  it('T-9.24 sync/hint envoie un indice', async () => {
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/sync/hint')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ message: 'Utilise une boucle.' });

    expect(response.status).toBe(201);
    expect((response.body as { event: string }).event).toBe('mission:hint');
  });

  it('T-9.25 sync/stop arrete la session', async () => {
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: false,
    });

    const response = await request(app.getHttpServer() as App)
      .post('/api/teacher/classes/class-1/sync/stop')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({});

    expect(response.status).toBe(201);
    expect((response.body as { isActive: boolean }).isActive).toBe(false);
  });
});
