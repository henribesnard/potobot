import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { xpForLevel } from '@potobot/shared';
import { getMe, type ApiUser } from '../services/api';
import { STORAGE_KEYS } from '../constants/storage';

interface LevelProgress {
  currentLevelXp: number;
  xpForNextLevel: number;
  totalXp: number;
}

function safeParseUser(value: string | null): ApiUser | null {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as ApiUser;
  } catch {
    return null;
  }
}

function xpRequiredForLevelStart(level: number): number {
  const normalizedLevel = Math.max(level, 1);
  return xpForLevel(normalizedLevel);
}

function computeLevelProgress(level: number, xp: number): LevelProgress {
  const safeLevel = Math.max(level, 1);
  const startXp = xpRequiredForLevelStart(safeLevel);
  const nextLevelStartXp = xpRequiredForLevelStart(safeLevel + 1);
  const xpForNextLevel = nextLevelStartXp - startXp;
  const currentLevelXp = Math.max(xp - startXp, 0);

  return {
    currentLevelXp,
    xpForNextLevel,
    totalXp: xp,
  };
}

export interface UseUserResult {
  user: ApiUser | null;
  isLoading: boolean;
  error: string | null;
  level: number;
  xp: number;
  streakDays: number;
  levelProgress: LevelProgress;
  refreshUser: () => Promise<void>;
}

export function useUser(): UseUserResult {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCachedUser = useCallback(async () => {
    const values = await AsyncStorage.multiGet([STORAGE_KEYS.userProfileCache, STORAGE_KEYS.user]);
    const profileCache = safeParseUser(values[0]?.[1] ?? null);
    const authCache = safeParseUser(values[1]?.[1] ?? null);

    setUser(profileCache ?? authCache);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await getMe();
      setUser(profile);
      await AsyncStorage.setItem(STORAGE_KEYS.userProfileCache, JSON.stringify(profile));
      await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
      setError(null);
    } catch (refreshError) {
      setError(
        refreshError instanceof Error ? refreshError.message : 'Chargement du profil impossible',
      );
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      setIsLoading(true);
      await loadCachedUser();

      if (!mounted) return;

      await refreshUser();

      if (mounted) {
        setIsLoading(false);
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [loadCachedUser, refreshUser]);

  const level = user?.level ?? 1;
  const xp = user?.xp ?? 0;
  const streakDays = user?.streakDays ?? 0;

  const levelProgress = useMemo(() => computeLevelProgress(level, xp), [level, xp]);

  return {
    user,
    isLoading,
    error,
    level,
    xp,
    streakDays,
    levelProgress,
    refreshUser,
  };
}
