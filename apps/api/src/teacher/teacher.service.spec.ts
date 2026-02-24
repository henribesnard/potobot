import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { TeacherService } from './teacher.service';
import { PrismaService } from '../database/prisma.service';

const mockPrismaService = {
  teacher: {
    findUnique: jest.fn(),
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
  user: {
    findUnique: jest.fn(),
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
};

const baseTeacher = {
  id: 'teacher-1',
  schoolId: 'school-1',
  school: {
    id: 'school-1',
    licenseType: 'class',
    maxClasses: 1,
    licenseExpiry: new Date('2027-01-01T00:00:00.000Z'),
  },
};

const baseClass = {
  id: 'class-1',
  teacherId: 'teacher-1',
  school: {
    id: 'school-1',
    licenseType: 'class',
    maxClasses: 1,
    licenseExpiry: new Date('2027-01-01T00:00:00.000Z'),
  },
  students: [],
  assignments: [],
  syncSession: null,
};

describe('TeacherService', () => {
  let service: TeacherService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeacherService, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    service = module.get<TeacherService>(TeacherService);
    jest.clearAllMocks();
  });

  // T-9.3 Un eleve peut etre ajoute a une classe
  it('T-9.3 addStudent ajoute un eleve', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.user.findUnique.mockResolvedValue({ id: 'user-1', username: 'luna42' });
    mockPrismaService.studentClass.findFirst.mockResolvedValue(null);
    mockPrismaService.studentClass.create.mockResolvedValue({ id: 'sc-1' });

    const result = await service.addStudent('teacher-1', 'class-1', { username: 'luna42' });
    expect(result.id).toBe('sc-1');
  });

  // T-9.4 Un eleve ne peut pas etre dans la meme classe deux fois
  it('T-9.4 addStudent rejette un doublon', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.user.findUnique.mockResolvedValue({ id: 'user-1', username: 'luna42' });
    mockPrismaService.studentClass.findFirst.mockResolvedValue({ id: 'existing' });

    await expect(
      service.addStudent('teacher-1', 'class-1', { username: 'luna42' }),
    ).rejects.toThrow(ConflictException);
  });

  // T-9.5 La suppression d'une classe ne supprime pas les comptes eleves
  it('T-9.5 deleteClass ne supprime pas les users', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.class.delete.mockResolvedValue({ id: 'class-1' });

    await service.deleteClass('teacher-1', 'class-1');
    expect(mockPrismaService.class.delete).toHaveBeenCalled();
    expect(mockPrismaService.user.delete).not.toHaveBeenCalled();
  });

  // T-9.6 Le nombre max de classes est respecte selon la licence
  it('T-9.6 createClass respecte maxClasses pour licence class', async () => {
    mockPrismaService.teacher.findUnique.mockResolvedValue(baseTeacher);
    mockPrismaService.class.count.mockResolvedValue(1);

    await expect(
      service.createClass('teacher-1', { name: 'CE1', gradeLevel: 'CE1' }),
    ).rejects.toThrow(BadRequestException);
  });

  // T-9.38 Une licence classe permet 1 classe et 35 eleves max
  it('T-9.38 licence class limite a 35 eleves', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue({
      ...baseClass,
      students: Array.from({ length: 35 }, (_, i) => ({ id: `student-${i}`, userId: `u-${i}` })),
    });

    await expect(
      service.addStudent('teacher-1', 'class-1', { username: 'new-student' }),
    ).rejects.toThrow(BadRequestException);
  });

  // T-9.39 Une licence etablissement permet des classes illimitees
  it('T-9.39 licence school autorise des classes supplementaires', async () => {
    mockPrismaService.teacher.findUnique.mockResolvedValue({
      ...baseTeacher,
      school: {
        ...baseTeacher.school,
        licenseType: 'school',
      },
    });
    mockPrismaService.class.create.mockResolvedValue({ id: 'class-new' });

    const result = await service.createClass('teacher-1', { name: 'CM1', gradeLevel: 'CM1' });
    expect(result.id).toBe('class-new');
  });

  // T-9.41 Le mode degrade s'active apres expiration
  it('T-9.41 createClass bloque si licence expiree', async () => {
    mockPrismaService.teacher.findUnique.mockResolvedValue({
      ...baseTeacher,
      school: {
        ...baseTeacher.school,
        licenseExpiry: new Date('2020-01-01T00:00:00.000Z'),
      },
    });

    await expect(
      service.createClass('teacher-1', { name: 'CE2', gradeLevel: 'CE2' }),
    ).rejects.toThrow(ForbiddenException);
  });

  // T-9.21 POST sync/start cree une session WebSocket
  it('T-9.21 startSync active une session', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    const result = await service.startSync('teacher-1', 'class-1', {
      galaxyId: 1,
      planetId: 11,
      missionId: 1,
    });
    expect(result.isActive).toBe(true);
  });

  // T-9.22 Les eleves connectes recoivent l'evenement mission:start
  it('T-9.22 startSync retourne event mission:start', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    const result = await service.startSync('teacher-1', 'class-1', {});
    expect(result.event).toBe('mission:start');
  });

  // T-9.23 La progression des eleves est visible en temps reel
  it('T-9.23 reportSyncProgress stocke la progression', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    const result = await service.reportSyncProgress('teacher-1', 'class-1', 'user-1', 66);
    expect(result.event).toBe('mission:progress');
    expect(result.progress['user-1']).toBe(66);
  });

  // T-9.24 L'enseignant peut envoyer un indice a toute la classe
  it('T-9.24 sendSyncHint retourne event mission:hint', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    const result = await service.sendSyncHint(
      'teacher-1',
      'class-1',
      'Pense a tester la condition',
    );
    expect(result.event).toBe('mission:hint');
  });

  // T-9.25 POST sync/stop ferme la session correctement
  it('T-9.25 stopSync desactive la session', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: false,
    });

    const result = await service.stopSync('teacher-1', 'class-1');
    expect(result.isActive).toBe(false);
  });

  // T-9.26 Un eleve deconnecte peut se reconnecter a la session
  it('T-9.26 startSync peut etre relance sans erreur', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
    });

    await service.startSync('teacher-1', 'class-1', {});
    const result = await service.startSync('teacher-1', 'class-1', {});
    expect(result.isActive).toBe(true);
  });

  // T-9.27 La session se ferme automatiquement apres 2h d'inactivite
  it('T-9.27 getSyncStatus ferme automatiquement une session inactive', async () => {
    mockPrismaService.class.findUnique.mockResolvedValue(baseClass);
    mockPrismaService.classSyncSession.findUnique.mockResolvedValue({
      classId: 'class-1',
      isActive: true,
      lastActivityAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    });
    mockPrismaService.classSyncSession.upsert.mockResolvedValue({
      classId: 'class-1',
      isActive: false,
    });

    const status = await service.getSyncStatus('teacher-1', 'class-1');
    expect(status.isActive).toBe(false);
  });
});
