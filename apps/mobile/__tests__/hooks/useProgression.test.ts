import { act, renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { curriculum } from '@potobot/shared';
import type { ApiProgressionRecord } from '../../src/services/api';
import { useProgression } from '../../src/hooks/useProgression';
import { getMyProgressions, getProgressionSummary } from '../../src/services/api';

jest.mock('../../src/services/api', () => ({
  ...jest.requireActual('../../src/services/api'),
  getMyProgressions: jest.fn(),
  getProgressionSummary: jest.fn(),
}));

const mockedGetMyProgressions = getMyProgressions as jest.MockedFunction<typeof getMyProgressions>;
const mockedGetProgressionSummary = getProgressionSummary as jest.MockedFunction<
  typeof getProgressionSummary
>;

function buildCompletedGalaxyProgressions(galaxyId: number): ApiProgressionRecord[] {
  const galaxy = curriculum.find((entry) => entry.id === galaxyId);
  if (!galaxy) {
    return [];
  }

  const records: ApiProgressionRecord[] = [];
  let index = 0;
  for (const planet of galaxy.planets) {
    for (const mission of planet.missions) {
      index += 1;
      records.push({
        id: `g${galaxyId}-p${planet.id}-m${mission.id}`,
        userId: 'u-1',
        galaxyId,
        planetId: planet.id,
        missionId: mission.id,
        status: 'completed',
        score: 95,
        starsEarned: 3,
        attempts: 1,
        completedAt: `2026-01-${String(10 + index).padStart(2, '0')}T10:00:00.000Z`,
        createdAt: `2026-01-${String(10 + index).padStart(2, '0')}T10:00:00.000Z`,
        updatedAt: `2026-01-${String(10 + index).padStart(2, '0')}T10:00:00.000Z`,
      });
    }
  }

  return records;
}

describe('useProgression hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedGetMyProgressions.mockResolvedValue([
      {
        id: 'p-1',
        userId: 'u-1',
        galaxyId: 1,
        planetId: 11,
        missionId: 1,
        status: 'completed',
        score: 92,
        starsEarned: 3,
        attempts: 1,
        completedAt: '2026-01-10T10:00:00.000Z',
        createdAt: '2026-01-10T10:00:00.000Z',
        updatedAt: '2026-01-10T10:00:00.000Z',
      },
      {
        id: 'p-2',
        userId: 'u-1',
        galaxyId: 1,
        planetId: 11,
        missionId: 2,
        status: 'in_progress',
        score: 0,
        starsEarned: 0,
        attempts: 1,
        completedAt: null,
        createdAt: '2026-01-11T10:00:00.000Z',
        updatedAt: '2026-01-11T10:00:00.000Z',
      },
    ]);

    mockedGetProgressionSummary.mockResolvedValue({
      xp: 250,
      level: 2,
      streakDays: 3,
      galaxies: [
        {
          galaxyId: 1,
          total: 4,
          completed: 1,
          percentage: 25,
        },
      ],
    });
  });

  // T-4.39 useProgression() charge les donnees depuis l'API
  it('T-4.39 charge les donnees API au montage', async () => {
    const { result } = renderHook(() => useProgression());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockedGetMyProgressions).toHaveBeenCalledTimes(1);
    expect(mockedGetProgressionSummary).toHaveBeenCalledTimes(1);
  });

  // T-4.40 useProgression() retourne l'etat correct pour chaque mission
  it('T-4.40 calcule correctement les etats de mission', async () => {
    const { result } = renderHook(() => useProgression());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.getMissionState(1, 11, 1)).toBe('completed');
    expect(result.current.getMissionState(1, 11, 2)).toBe('in_progress');
    expect(result.current.getMissionState(1, 11, 3)).toBe('locked');
  });

  // T-4.41 useProgression() cache les donnees localement
  it('T-4.41 ecrit la progression en cache local', async () => {
    renderHook(() => useProgression());

    await waitFor(() => {
      expect((AsyncStorage as { multiSet: jest.Mock }).multiSet).toHaveBeenCalled();
    });
  });

  // T-4.42 useProgression() synchronise les changements avec le backend
  it('T-4.42 met a jour l etat apres refresh', async () => {
    const { result } = renderHook(() => useProgression());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    mockedGetMyProgressions.mockResolvedValue([
      {
        id: 'p-1',
        userId: 'u-1',
        galaxyId: 1,
        planetId: 11,
        missionId: 1,
        status: 'completed',
        score: 92,
        starsEarned: 3,
        attempts: 1,
        completedAt: '2026-01-10T10:00:00.000Z',
        createdAt: '2026-01-10T10:00:00.000Z',
        updatedAt: '2026-01-10T10:00:00.000Z',
      },
      {
        id: 'p-2',
        userId: 'u-1',
        galaxyId: 1,
        planetId: 11,
        missionId: 2,
        status: 'completed',
        score: 75,
        starsEarned: 2,
        attempts: 2,
        completedAt: '2026-01-12T10:00:00.000Z',
        createdAt: '2026-01-11T10:00:00.000Z',
        updatedAt: '2026-01-12T10:00:00.000Z',
      },
    ]);

    await act(async () => {
      await result.current.refreshProgression();
    });

    expect(result.current.getMissionState(1, 11, 2)).toBe('completed');
  });

  // T-6.45 Completer Galaxie 1 debloque Galaxie 2
  it('T-6.45 debloque la galaxie 2 quand la galaxie 1 est completee', async () => {
    mockedGetMyProgressions.mockResolvedValue(buildCompletedGalaxyProgressions(1));

    const { result } = renderHook(() => useProgression());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isGalaxyUnlocked(2)).toBe(true);
  });

  // T-6.46 La progression ML est sauvegardee correctement
  it('T-6.46 sauvegarde correctement la progression ML dans le cache', async () => {
    mockedGetMyProgressions.mockResolvedValue([
      ...buildCompletedGalaxyProgressions(1),
      {
        id: 'ml-1',
        userId: 'u-1',
        galaxyId: 2,
        planetId: 21,
        missionId: 1,
        status: 'completed',
        score: 88,
        starsEarned: 3,
        attempts: 2,
        completedAt: '2026-02-01T10:00:00.000Z',
        createdAt: '2026-02-01T10:00:00.000Z',
        updatedAt: '2026-02-01T10:00:00.000Z',
      },
    ]);

    const { result } = renderHook(() => useProgression());
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.getMissionState(2, 21, 1)).toBe('completed');
    expect((AsyncStorage as { multiSet: jest.Mock }).multiSet).toHaveBeenCalled();
  });

  // T-7.55 Completer Galaxie 2 debloque Galaxie 3
  it('T-7.55 debloque la galaxie 3 quand la galaxie 2 est completee', async () => {
    mockedGetMyProgressions.mockResolvedValue([
      ...buildCompletedGalaxyProgressions(1),
      ...buildCompletedGalaxyProgressions(2),
    ]);

    const { result } = renderHook(() => useProgression());
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isGalaxyUnlocked(3)).toBe(true);
  });

  // T-7.56 La progression RL est sauvegardee correctement
  it('T-7.56 sauvegarde correctement la progression RL', async () => {
    mockedGetMyProgressions.mockResolvedValue([
      ...buildCompletedGalaxyProgressions(1),
      ...buildCompletedGalaxyProgressions(2),
      {
        id: 'rl-1',
        userId: 'u-1',
        galaxyId: 3,
        planetId: 31,
        missionId: 1,
        status: 'completed',
        score: 90,
        starsEarned: 3,
        attempts: 1,
        completedAt: '2026-02-12T10:00:00.000Z',
        createdAt: '2026-02-12T10:00:00.000Z',
        updatedAt: '2026-02-12T10:00:00.000Z',
      },
    ]);

    const { result } = renderHook(() => useProgression());
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.getMissionState(3, 31, 1)).toBe('completed');
    expect((AsyncStorage as { multiSet: jest.Mock }).multiSet).toHaveBeenCalled();
  });

  // T-7.58 Completer la Galaxie 3 marque le parcours comme termine
  it('T-7.58 marque le parcours comme termine quand les 3 galaxies sont completees', async () => {
    mockedGetMyProgressions.mockResolvedValue([
      ...buildCompletedGalaxyProgressions(1),
      ...buildCompletedGalaxyProgressions(2),
      ...buildCompletedGalaxyProgressions(3),
    ]);

    const { result } = renderHook(() => useProgression());
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.stats.completedMissions).toBe(result.current.stats.totalMissions);
    expect(result.current.nextMission).toBeNull();
  });

  // T-7.60 Tous les etats de progression sont corrects apres les 3 galaxies
  it('T-7.60 expose des etats de progression coherents apres completion totale', async () => {
    mockedGetMyProgressions.mockResolvedValue([
      ...buildCompletedGalaxyProgressions(1),
      ...buildCompletedGalaxyProgressions(2),
      ...buildCompletedGalaxyProgressions(3),
    ]);

    const { result } = renderHook(() => useProgression());
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isGalaxyUnlocked(1)).toBe(true);
    expect(result.current.isGalaxyUnlocked(2)).toBe(true);
    expect(result.current.isGalaxyUnlocked(3)).toBe(true);
    expect(result.current.getPlanetState(3, 31)).toBe('completed');
    expect(result.current.getPlanetState(3, 32)).toBe('completed');
    expect(result.current.getPlanetState(3, 33)).toBe('completed');
  });
});
