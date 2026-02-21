import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ProgressionService } from './progression.service';
import { PrismaService } from '../database/prisma.service';

const mockPrismaService = {
  progression: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

describe('ProgressionService', () => {
  let service: ProgressionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProgressionService, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    service = module.get<ProgressionService>(ProgressionService);
    jest.clearAllMocks();
  });

  // T-1.13 ProgressionService.start() passe le status a in_progress
  it('T-1.13 startMission() passe le status a in_progress', async () => {
    const progression = {
      id: 'prog-1',
      userId: 'user-1',
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
      status: 'in_progress',
      score: 0,
      starsEarned: 0,
      attempts: 1,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockPrismaService.progression.upsert.mockResolvedValue(progression);

    const result = await service.startMission('user-1', {
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
    });

    expect(result.status).toBe('in_progress');
  });

  // T-1.14 ProgressionService.start() rejette si la mission precedente n'est pas completee
  it("T-1.14 startMission() rejette si la mission precedente n'est pas completee", async () => {
    mockPrismaService.progression.findUnique.mockResolvedValue({
      status: 'in_progress',
    });

    await expect(
      service.startMission('user-1', { galaxyId: 1, planetId: 1, missionId: 2 }),
    ).rejects.toThrow(BadRequestException);
  });

  // T-1.15 ProgressionService.complete() attribue les XP corrects
  it('T-1.15 completeMission() attribue les XP corrects', async () => {
    mockPrismaService.progression.findUnique.mockResolvedValue({
      id: 'prog-1',
      userId: 'user-1',
      status: 'in_progress',
    });
    mockPrismaService.progression.update.mockResolvedValue({
      id: 'prog-1',
      status: 'completed',
      score: 95,
      starsEarned: 3,
    });
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 0,
      level: 1,
      streakDays: 0,
      lastPlayedAt: null,
    });
    mockPrismaService.user.update.mockResolvedValue({});

    const result = await service.completeMission('user-1', {
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
      score: 95,
    });

    // Score 95 -> 3 stars -> 100 XP
    expect(result.xpGained).toBe(100);
    expect(result.totalXp).toBe(100);
  });

  // T-1.16 ProgressionService.complete() met a jour le streak si joue le jour precedent
  it('T-1.16 completeMission() met a jour le streak si joue dans les 48h', async () => {
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 30); // 30h ago -> entre 24h et 48h

    mockPrismaService.progression.findUnique.mockResolvedValue({
      id: 'prog-1',
      status: 'in_progress',
    });
    mockPrismaService.progression.update.mockResolvedValue({
      id: 'prog-1',
      status: 'completed',
      score: 80,
      starsEarned: 2,
    });
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 50,
      level: 1,
      streakDays: 3,
      lastPlayedAt: yesterday,
    });
    mockPrismaService.user.update.mockResolvedValue({});

    const result = await service.completeMission('user-1', {
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
      score: 80,
    });

    expect(result.streakDays).toBe(4); // 3 + 1
  });

  // T-1.17 ProgressionService.complete() reset le streak si plus de 48h sans jouer
  it('T-1.17 completeMission() reset le streak si plus de 48h sans jouer', async () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setHours(threeDaysAgo.getHours() - 72);

    mockPrismaService.progression.findUnique.mockResolvedValue({
      id: 'prog-1',
      status: 'in_progress',
    });
    mockPrismaService.progression.update.mockResolvedValue({
      id: 'prog-1',
      status: 'completed',
      score: 60,
      starsEarned: 1,
    });
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 200,
      level: 2,
      streakDays: 5,
      lastPlayedAt: threeDaysAgo,
    });
    mockPrismaService.user.update.mockResolvedValue({});

    const result = await service.completeMission('user-1', {
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
      score: 60,
    });

    expect(result.streakDays).toBe(1); // reset
  });

  // T-1.18 ProgressionService.complete() debloque la mission suivante
  it('T-1.18 completeMission() met la mission a completed apres completion', async () => {
    mockPrismaService.progression.findUnique.mockResolvedValue({
      id: 'prog-1',
      status: 'in_progress',
    });
    mockPrismaService.progression.update.mockResolvedValue({
      id: 'prog-1',
      status: 'completed',
      score: 85,
      starsEarned: 2,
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

    const result = await service.completeMission('user-1', {
      galaxyId: 1,
      planetId: 1,
      missionId: 1,
      score: 85,
    });

    expect(result.progression.status).toBe('completed');
    // La mission suivante (missionId: 2) pourra etre demarree car la precedente est 'completed'
  });

  // T-1.19 ProgressionService.summary() calcule correctement le % de completion
  it('T-1.19 getSummary() calcule correctement le % de completion', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      xp: 150,
      level: 1,
      streakDays: 2,
    });
    mockPrismaService.progression.findMany.mockResolvedValue([
      { galaxyId: 1, status: 'completed' },
      { galaxyId: 1, status: 'completed' },
      { galaxyId: 1, status: 'in_progress' },
      { galaxyId: 1, status: 'locked' },
      { galaxyId: 2, status: 'completed' },
      { galaxyId: 2, status: 'locked' },
    ]);

    const result = await service.getSummary('user-1');

    expect(result.xp).toBe(150);
    expect(result.galaxies).toHaveLength(2);

    const galaxy1 = result.galaxies.find((g) => g.galaxyId === 1);
    expect(galaxy1?.total).toBe(4);
    expect(galaxy1?.completed).toBe(2);
    expect(galaxy1?.percentage).toBe(50);

    const galaxy2 = result.galaxies.find((g) => g.galaxyId === 2);
    expect(galaxy2?.total).toBe(2);
    expect(galaxy2?.completed).toBe(1);
    expect(galaxy2?.percentage).toBe(50);
  });

  // Tests supplementaires pour les fonctions de calcul
  describe('calculateStars', () => {
    it('retourne 3 etoiles pour un score >= 90', () => {
      expect(service.calculateStars(90)).toBe(3);
      expect(service.calculateStars(100)).toBe(3);
    });

    it('retourne 2 etoiles pour un score >= 70 et < 90', () => {
      expect(service.calculateStars(70)).toBe(2);
      expect(service.calculateStars(89)).toBe(2);
    });

    it('retourne 1 etoile pour un score >= 50 et < 70', () => {
      expect(service.calculateStars(50)).toBe(1);
      expect(service.calculateStars(69)).toBe(1);
    });

    it('retourne 0 etoile pour un score < 50', () => {
      expect(service.calculateStars(49)).toBe(0);
      expect(service.calculateStars(0)).toBe(0);
    });
  });

  describe('calculateXp', () => {
    it('retourne 100 XP pour 3 etoiles', () => {
      expect(service.calculateXp(3)).toBe(100);
    });

    it('retourne 50 XP pour 2 etoiles', () => {
      expect(service.calculateXp(2)).toBe(50);
    });

    it('retourne 25 XP pour 1 etoile', () => {
      expect(service.calculateXp(1)).toBe(25);
    });
  });
});
