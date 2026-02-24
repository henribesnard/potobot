import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesService } from './challenges.service';
import { PrismaService } from '../database/prisma.service';

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
  },
};

describe('ChallengesService', () => {
  let service: ChallengesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChallengesService, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    service = module.get<ChallengesService>(ChallengesService);
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  // T-8.43 GET /api/challenges/current retourne un defi valide
  it('T-8.43 getCurrentChallenge retourne un defi valide', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [],
    });

    const challenge = await service.getCurrentChallenge('user-1');
    expect(challenge.id).toBeTruthy();
    expect(challenge.skillId).toBeTruthy();
  });

  // T-8.44 Le defi change chaque semaine (lundi 00:00 UTC)
  it('T-8.44 le defi change entre deux semaines', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [],
    });

    jest.useFakeTimers().setSystemTime(new Date('2026-02-23T10:00:00.000Z'));
    const weekA = await service.getCurrentChallenge('user-1');

    jest.useFakeTimers().setSystemTime(new Date('2026-03-02T10:00:00.000Z'));
    const weekB = await service.getCurrentChallenge('user-1');

    expect(weekA.id).not.toBe(weekB.id);
  });

  // T-8.45 Le defi ne teste que des competences deja acquises
  it('T-8.45 la competence choisie est deja maitrisee', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [
        { galaxyId: 1, planetId: 11, missionId: 1, status: 'completed' },
        { galaxyId: 1, planetId: 11, missionId: 2, status: 'completed' },
      ],
    });

    const challenge = await service.getCurrentChallenge('user-1');
    expect(['sequence']).toContain(challenge.skillId);
  });

  // T-8.46 Le timer de 5 minutes fonctionne correctement
  it('T-8.46 la duree du defi est de 5 minutes', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [],
    });
    const challenge = await service.getCurrentChallenge('user-1');
    expect(challenge.durationMinutes).toBe(5);
  });

  // T-8.47 Les XP de participation sont attribues
  it('T-8.47 les XP de participation sont definis', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [],
    });
    const challenge = await service.getCurrentChallenge('user-1');
    expect(challenge.participationXp).toBe(20);
  });

  // T-8.48 Les XP de completion sont attribues
  it('T-8.48 les XP de completion sont definis', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [],
    });
    const challenge = await service.getCurrentChallenge('user-1');
    expect(challenge.completionXp).toBe(50);
  });

  // T-8.49 Le classement est optionnel (mode scolaire uniquement)
  it('T-8.49 rankingEnabled est false par defaut', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      progressions: [],
    });
    const challenge = await service.getCurrentChallenge('user-1');
    expect(challenge.rankingEnabled).toBe(false);
  });
});
