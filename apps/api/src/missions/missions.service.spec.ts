import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ProgressionService } from '../progression/progression.service';
import { MissionsService } from './missions.service';

const mockProgressionService = {
  startMission: jest.fn(),
  completeMission: jest.fn(),
};

describe('MissionsService', () => {
  let service: MissionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MissionsService,
        { provide: ProgressionService, useValue: mockProgressionService },
      ],
    }).compile();

    service = module.get<MissionsService>(MissionsService);
    jest.clearAllMocks();
  });

  it('retourne la definition de mission', () => {
    const mission = service.getMissionDefinition(1, 11, 1);
    expect(mission.id).toBe('g1-p11-m1');
  });

  it('leve NotFoundException si mission absente', () => {
    expect(() => service.getMissionDefinition(9, 99, 99)).toThrow(NotFoundException);
  });

  it('soumet une mission valide et complete la progression', async () => {
    mockProgressionService.startMission.mockResolvedValue({});
    mockProgressionService.completeMission.mockResolvedValue({
      xpGained: 100,
      totalXp: 200,
      level: 2,
      streakDays: 3,
      progression: { status: 'completed' },
    });

    const response = await service.submitMission('user-1', {
      galaxyId: 1,
      planetId: 11,
      missionId: 1,
      solution: {
        sequence: ['wake_up', 'wash', 'eat', 'dress', 'brush_teeth'],
      },
      timeSpent: 80,
      hintsUsed: 0,
    });

    expect(response.success).toBe(true);
    expect(response.score.stars).toBe(3);
    expect(mockProgressionService.completeMission).toHaveBeenCalledTimes(1);
    const completeCalls = mockProgressionService.completeMission.mock.calls as Array<
      [string, { score: number }]
    >;
    const firstCall = completeCalls[0];
    expect(firstCall?.[0]).toBe('user-1');
    expect(firstCall?.[1].score).toBeGreaterThan(0);
  });

  it('retourne un echec sans completer la progression si solution incorrecte', async () => {
    mockProgressionService.startMission.mockResolvedValue({});

    const response = await service.submitMission('user-1', {
      galaxyId: 1,
      planetId: 11,
      missionId: 1,
      solution: {
        sequence: ['eat', 'wake_up', 'wash', 'dress', 'brush_teeth'],
      },
      timeSpent: 100,
      hintsUsed: 0,
    });

    expect(response.success).toBe(false);
    expect(response.score.score).toBe(0);
    expect(mockProgressionService.completeMission).not.toHaveBeenCalled();
  });

  it('retourne un leaderboard vide par defaut', () => {
    const leaderboard = service.getLeaderboard('1-11-1');
    expect(leaderboard.missionId).toBe('1-11-1');
    expect(leaderboard.entries).toEqual([]);
  });
});
