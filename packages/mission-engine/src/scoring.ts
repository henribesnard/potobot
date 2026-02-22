import type { HintLevel, MissionDefinition, ScoreResult } from './types';

export function hintPenaltyMultiplier(levels: HintLevel[]): number {
  const highest = levels.reduce<HintLevel>((max, level) => (level > max ? level : max), 0);

  if (highest >= 3) return 0.5;
  if (highest === 2) return 0.75;
  if (highest === 1) return 0.9;
  return 1;
}

export function scoreToStars(score: number, thresholds: [number, number, number]): number {
  const [oneStar, twoStars, threeStars] = thresholds;

  if (score >= threeStars) return 3;
  if (score >= twoStars) return 2;
  if (score >= oneStar) return 1;
  return 0;
}

export function starsToXp(stars: number): number {
  if (stars >= 3) return 100;
  if (stars === 2) return 50;
  if (stars === 1) return 25;
  return 0;
}

export function computeScore(params: {
  definition: MissionDefinition;
  errors: number;
  hintsUsed: HintLevel[];
  completedInSec: number | null;
  validationSuccess: boolean;
  customPenalty?: number;
}): ScoreResult {
  const {
    definition,
    errors,
    hintsUsed,
    completedInSec,
    validationSuccess,
    customPenalty = 0,
  } = params;

  if (!validationSuccess) {
    return {
      score: 0,
      stars: 0,
      xpReward: 0,
      breakdown: {
        baseScore: definition.maxScore,
        errorPenalty: errors * 5,
        hintMultiplier: hintPenaltyMultiplier(hintsUsed),
        hintPenalty: definition.maxScore,
        speedBonus: 0,
        customPenalty,
      },
    };
  }

  const baseScore = definition.maxScore;
  const errorPenalty = errors * 5;
  const afterErrors = Math.max(baseScore - errorPenalty, 0);

  const hintMultiplier = hintPenaltyMultiplier(hintsUsed);
  const afterHints = Math.round(afterErrors * hintMultiplier);
  const hintPenalty = Math.max(afterErrors - afterHints, 0);

  const speedBonus =
    completedInSec !== null && completedInSec <= definition.estimatedDurationSec / 2 ? 10 : 0;

  const rawScore = Math.round(afterHints + speedBonus - customPenalty);
  const score = Math.max(0, Math.min(rawScore, definition.maxScore + 10));
  const stars = scoreToStars(score, definition.starThresholds);
  const xpReward = starsToXp(stars);

  return {
    score,
    stars,
    xpReward,
    breakdown: {
      baseScore,
      errorPenalty,
      hintMultiplier,
      hintPenalty,
      speedBonus,
      customPenalty,
    },
  };
}
