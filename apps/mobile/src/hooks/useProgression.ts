import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { curriculum } from '@potobot/shared';
import {
  getMyProgressions,
  getProgressionSummary,
  type ApiProgressionRecord,
  type ApiProgressionSummary,
} from '../services/api';
import { STORAGE_KEYS } from '../constants/storage';

export type MissionUiState = 'locked' | 'unlocked' | 'in_progress' | 'completed';
export type PlanetUiState = 'locked' | 'current' | 'completed';

interface MissionViewState {
  state: MissionUiState;
  stars: number;
}

interface PlanetViewState {
  state: PlanetUiState;
  completion: number;
  completedCount: number;
  totalCount: number;
}

interface GalaxyViewState {
  completion: number;
  completedCount: number;
  totalCount: number;
  unlocked: boolean;
}

export interface NextMission {
  galaxyId: number;
  planetId: number;
  missionId: number;
  title: string;
}

export interface ProgressionStats {
  completedMissions: number;
  totalMissions: number;
  totalStars: number;
  estimatedPlayMinutes: number;
  masteredSkills: string[];
}

interface ProgressionView {
  missionMap: Record<string, MissionViewState>;
  planetMap: Record<string, PlanetViewState>;
  galaxyMap: Record<number, GalaxyViewState>;
  nextMission: NextMission | null;
  stats: ProgressionStats;
}

function missionKey(galaxyId: number, planetId: number, missionId: number): string {
  return `${galaxyId}-${planetId}-${missionId}`;
}

function planetKey(galaxyId: number, planetId: number): string {
  return `${galaxyId}-${planetId}`;
}

function safeParse<T>(value: string | null): T | null {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function buildProgressionView(progressions: ApiProgressionRecord[]): ProgressionView {
  const missionMap: Record<string, MissionViewState> = {};
  const planetMap: Record<string, PlanetViewState> = {};
  const galaxyMap: Record<number, GalaxyViewState> = {};

  const remoteMap = new Map<string, ApiProgressionRecord>();
  for (const progression of progressions) {
    remoteMap.set(
      missionKey(progression.galaxyId, progression.planetId, progression.missionId),
      progression,
    );
  }

  let previousGalaxyCompleted = true;

  for (const [galaxyIndex, galaxy] of curriculum.entries()) {
    const isFirstGalaxy = galaxyIndex === 0;
    const galaxyUnlocked = isFirstGalaxy || previousGalaxyCompleted;
    let galaxyCompletedCount = 0;
    let galaxyTotalCount = 0;
    let previousPlanetCompleted = true;

    for (const [planetIndex, planet] of galaxy.planets.entries()) {
      const isFirstPlanet = planetIndex === 0;
      const hasPlanetProgress = planet.missions.some((mission) =>
        remoteMap.has(missionKey(galaxy.id, planet.id, mission.id)),
      );
      const planetUnlocked =
        (galaxyUnlocked && (isFirstPlanet || previousPlanetCompleted)) || hasPlanetProgress;

      let previousMissionCompleted = true;
      let planetCompletedCount = 0;
      const planetTotalCount = planet.missions.length;

      for (const [missionIndex, mission] of planet.missions.entries()) {
        const isFirstMission = missionIndex === 0;
        const key = missionKey(galaxy.id, planet.id, mission.id);
        const remote = remoteMap.get(key);
        const missionUnlocked =
          (planetUnlocked && (isFirstMission || previousMissionCompleted)) || Boolean(remote);

        let state: MissionUiState = 'locked';
        if (remote?.status === 'completed') {
          state = 'completed';
        } else if (remote?.status === 'in_progress' && missionUnlocked) {
          state = 'in_progress';
        } else if (missionUnlocked) {
          state = 'unlocked';
        }

        if (state === 'completed') {
          planetCompletedCount += 1;
        }

        missionMap[key] = {
          state,
          stars: remote?.starsEarned ?? 0,
        };

        previousMissionCompleted = state === 'completed';
      }

      const completion =
        planetTotalCount > 0 ? Math.round((planetCompletedCount / planetTotalCount) * 100) : 0;
      const planetState: PlanetUiState =
        planetCompletedCount === planetTotalCount
          ? 'completed'
          : planetUnlocked
            ? 'current'
            : 'locked';

      planetMap[planetKey(galaxy.id, planet.id)] = {
        state: planetState,
        completion,
        completedCount: planetCompletedCount,
        totalCount: planetTotalCount,
      };

      previousPlanetCompleted = planetState === 'completed';
      galaxyCompletedCount += planetCompletedCount;
      galaxyTotalCount += planetTotalCount;
    }

    const galaxyCompletion =
      galaxyTotalCount > 0 ? Math.round((galaxyCompletedCount / galaxyTotalCount) * 100) : 0;
    const hasGalaxyProgress = galaxyCompletedCount > 0;

    galaxyMap[galaxy.id] = {
      completion: galaxyCompletion,
      completedCount: galaxyCompletedCount,
      totalCount: galaxyTotalCount,
      unlocked: galaxyUnlocked || hasGalaxyProgress,
    };

    previousGalaxyCompleted = galaxyCompletion === 100;
  }

  let nextMission: NextMission | null = null;

  for (const galaxy of curriculum) {
    for (const planet of galaxy.planets) {
      for (const mission of planet.missions) {
        const state = missionMap[missionKey(galaxy.id, planet.id, mission.id)]?.state;
        if (!nextMission && (state === 'in_progress' || state === 'unlocked')) {
          nextMission = {
            galaxyId: galaxy.id,
            planetId: planet.id,
            missionId: mission.id,
            title: mission.title,
          };
        }
      }
    }
  }

  const stats = curriculum.reduce<ProgressionStats>(
    (accumulator, galaxy) => {
      for (const planet of galaxy.planets) {
        const planetState = planetMap[planetKey(galaxy.id, planet.id)];
        if (planetState?.state === 'completed') {
          accumulator.masteredSkills.push(planet.concept);
        }

        for (const mission of planet.missions) {
          const missionState = missionMap[missionKey(galaxy.id, planet.id, mission.id)];
          accumulator.totalMissions += 1;
          accumulator.totalStars += missionState?.stars ?? 0;
          if (missionState?.state === 'completed') {
            accumulator.completedMissions += 1;
            accumulator.estimatedPlayMinutes += mission.duration;
          }
        }
      }

      return accumulator;
    },
    {
      completedMissions: 0,
      totalMissions: 0,
      totalStars: 0,
      estimatedPlayMinutes: 0,
      masteredSkills: [],
    },
  );

  return {
    missionMap,
    planetMap,
    galaxyMap,
    nextMission,
    stats,
  };
}

export interface UseProgressionResult {
  isLoading: boolean;
  error: string | null;
  summary: ApiProgressionSummary | null;
  nextMission: NextMission | null;
  stats: ProgressionStats;
  refreshProgression: () => Promise<void>;
  getMissionState: (galaxyId: number, planetId: number, missionId: number) => MissionUiState;
  getMissionStars: (galaxyId: number, planetId: number, missionId: number) => number;
  getPlanetState: (galaxyId: number, planetId: number) => PlanetUiState;
  getPlanetCompletion: (galaxyId: number, planetId: number) => number;
  getPlanetProgressCount: (
    galaxyId: number,
    planetId: number,
  ) => { completedCount: number; totalCount: number };
  getGalaxyProgress: (galaxyId: number) => number;
  isGalaxyUnlocked: (galaxyId: number) => boolean;
}

export function useProgression(): UseProgressionResult {
  const [progressions, setProgressions] = useState<ApiProgressionRecord[]>([]);
  const [summary, setSummary] = useState<ApiProgressionSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCache = useCallback(async () => {
    const values = await AsyncStorage.multiGet([
      STORAGE_KEYS.progressionCache,
      STORAGE_KEYS.progressionSummaryCache,
    ]);
    const cachedProgressions = safeParse<ApiProgressionRecord[]>(values[0]?.[1] ?? null);
    const cachedSummary = safeParse<ApiProgressionSummary>(values[1]?.[1] ?? null);

    if (cachedProgressions) {
      setProgressions(cachedProgressions);
    }

    if (cachedSummary) {
      setSummary(cachedSummary);
    }
  }, []);

  const refreshProgression = useCallback(async () => {
    try {
      const [freshProgressions, freshSummary] = await Promise.all([
        getMyProgressions(),
        getProgressionSummary(),
      ]);

      setProgressions(freshProgressions);
      setSummary(freshSummary);
      setError(null);

      await AsyncStorage.multiSet([
        [STORAGE_KEYS.progressionCache, JSON.stringify(freshProgressions)],
        [STORAGE_KEYS.progressionSummaryCache, JSON.stringify(freshSummary)],
      ]);
    } catch (refreshError) {
      setError(
        refreshError instanceof Error
          ? refreshError.message
          : 'Chargement de la progression impossible',
      );
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      setIsLoading(true);
      await loadCache();

      if (!mounted) return;

      await refreshProgression();

      if (mounted) {
        setIsLoading(false);
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [loadCache, refreshProgression]);

  const view = useMemo(() => buildProgressionView(progressions), [progressions]);

  const getMissionState = useCallback(
    (galaxyId: number, planetId: number, missionId: number): MissionUiState =>
      view.missionMap[missionKey(galaxyId, planetId, missionId)]?.state ?? 'locked',
    [view.missionMap],
  );

  const getMissionStars = useCallback(
    (galaxyId: number, planetId: number, missionId: number): number =>
      view.missionMap[missionKey(galaxyId, planetId, missionId)]?.stars ?? 0,
    [view.missionMap],
  );

  const getPlanetState = useCallback(
    (galaxyId: number, planetId: number): PlanetUiState =>
      view.planetMap[planetKey(galaxyId, planetId)]?.state ?? 'locked',
    [view.planetMap],
  );

  const getPlanetCompletion = useCallback(
    (galaxyId: number, planetId: number): number =>
      view.planetMap[planetKey(galaxyId, planetId)]?.completion ?? 0,
    [view.planetMap],
  );

  const getPlanetProgressCount = useCallback(
    (galaxyId: number, planetId: number) => ({
      completedCount: view.planetMap[planetKey(galaxyId, planetId)]?.completedCount ?? 0,
      totalCount: view.planetMap[planetKey(galaxyId, planetId)]?.totalCount ?? 0,
    }),
    [view.planetMap],
  );

  const getGalaxyProgress = useCallback(
    (galaxyId: number): number => view.galaxyMap[galaxyId]?.completion ?? 0,
    [view.galaxyMap],
  );

  const isGalaxyUnlocked = useCallback(
    (galaxyId: number): boolean => view.galaxyMap[galaxyId]?.unlocked ?? galaxyId === 1,
    [view.galaxyMap],
  );

  return {
    isLoading,
    error,
    summary,
    nextMission: view.nextMission,
    stats: view.stats,
    refreshProgression,
    getMissionState,
    getMissionStars,
    getPlanetState,
    getPlanetCompletion,
    getPlanetProgressCount,
    getGalaxyProgress,
    isGalaxyUnlocked,
  };
}
