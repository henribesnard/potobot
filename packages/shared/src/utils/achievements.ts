import { achievements } from '../data/achievements';
import type { AchievementDefinition } from '../types';

export interface AchievementProgress {
  completedMissions: number;
  perfectMissions: number;
  tapsCount: number;
  level: number;
  streakDays: number;
  unlockedPlanetsByGalaxy?: Record<number, number>;
  totalPlanetsByGalaxy?: Record<number, number>;
  completedGalaxies?: number[];
  classifierAccuracy?: number;
  rlConvergenceEpisodes?: number;
  unlockedDances?: number;
  equippedCategories?: number;
}

type Rule = (progress: AchievementProgress) => boolean;

const achievementRules: Record<string, Rule> = {
  premier_pas: (p) => p.completedMissions >= 1,
  explorateur_g1: (p) => {
    const unlocked = p.unlockedPlanetsByGalaxy?.[1] ?? 0;
    const total = p.totalPlanetsByGalaxy?.[1] ?? 4;
    return unlocked >= total;
  },
  savant_g2: (p) => (p.completedGalaxies ?? []).includes(2),
  sage_g3: (p) => (p.completedGalaxies ?? []).includes(3),
  perfectionniste_10: (p) => p.perfectMissions >= 10,
  completiste_40: (p) => p.completedMissions >= 40,
  niveau_10: (p) => p.level >= 10,
  niveau_25: (p) => p.level >= 25,
  niveau_50: (p) => p.level >= 50,
  streak_30: (p) => p.streakDays >= 30,
  data_scientist_90: (p) => (p.classifierAccuracy ?? 0) >= 0.9,
  dresseur_rl_50: (p) => {
    const episodes = p.rlConvergenceEpisodes;
    return episodes !== undefined && episodes > 0 && episodes <= 50;
  },
  tapoteur_100: (p) => p.tapsCount >= 100,
  danseur_all: (p) => (p.unlockedDances ?? 0) >= 5,
  style_icon: (p) => (p.equippedCategories ?? 0) >= 5,
  rainbow_flame: (p) => p.streakDays >= 30,
};

export function evaluateAchievements(
  progress: AchievementProgress,
  alreadyUnlockedCodes: string[],
): string[] {
  const unlocked = new Set(alreadyUnlockedCodes);
  const newlyUnlocked: string[] = [];

  for (const achievement of achievements) {
    if (unlocked.has(achievement.code)) {
      continue;
    }

    const rule = achievementRules[achievement.code];
    if (!rule) {
      continue;
    }

    if (rule(progress)) {
      newlyUnlocked.push(achievement.code);
      unlocked.add(achievement.code);
    }
  }

  return newlyUnlocked;
}

export interface AchievementStatus extends AchievementDefinition {
  unlocked: boolean;
}

export function buildAchievementStatuses(unlockedCodes: string[]): AchievementStatus[] {
  const unlockedSet = new Set(unlockedCodes);
  return achievements.map((achievement) => ({
    ...achievement,
    unlocked: unlockedSet.has(achievement.code),
  }));
}
