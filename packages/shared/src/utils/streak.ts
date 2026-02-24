export interface StreakResult {
  streakDays: number;
  streakBest: number;
}

export function streakXpMultiplier(streakDays: number): number {
  const safeStreak = Math.max(0, Math.floor(streakDays));
  if (safeStreak >= 30) return 2;
  if (safeStreak >= 14) return 1.5;
  if (safeStreak >= 7) return 1.25;
  if (safeStreak >= 3) return 1.1;
  return 1;
}

export function updateDailyStreak(
  lastPlayedAt: Date | null,
  currentStreak: number,
  bestStreak: number,
  now: Date,
): StreakResult {
  const safeCurrent = Math.max(0, Math.floor(currentStreak));
  const safeBest = Math.max(0, Math.floor(bestStreak));

  if (!lastPlayedAt) {
    return { streakDays: 1, streakBest: Math.max(safeBest, 1) };
  }

  const elapsedHours = (now.getTime() - lastPlayedAt.getTime()) / 3600000;
  let streakDays = safeCurrent;

  if (elapsedHours < 24) {
    streakDays = Math.max(safeCurrent, 1);
  } else if (elapsedHours <= 48) {
    streakDays = Math.max(safeCurrent + 1, 1);
  } else {
    streakDays = 1;
  }

  return {
    streakDays,
    streakBest: Math.max(safeBest, streakDays),
  };
}
