export const MAX_LEVEL = 50;

const LEVEL_TITLES = [
  'Curieux',
  'Explorateur',
  'Apprenti',
  'Analyste',
  'Codeur Junior',
  'Pilote',
  'Constructeur',
  'Inventif',
  'Resoluteur',
  'Pionnier',
  'Logicien',
  'Penseur',
  'Inventeur',
  'Strategiste',
  'Architecte',
  'Createur',
  'Mecanicien IA',
  'Concepteur',
  'Orchestrateur',
  'Navigateur Expert',
  'Scientifique',
  'Chercheur',
  'Expert',
  'Maitre',
  'Ingenieur',
  'Analyste Senior',
  'Operateur Elite',
  'Planificateur',
  'Catalyseur',
  'Grand Experimentateur',
  'Visionnaire',
  'Prodige',
  'Virtuose',
  'Inspire',
  'Commandant',
  'Optimiseur',
  'Stratege Supreme',
  'Createur Nexus',
  'Chef de Mission',
  'Transcendant',
  'Legendaire',
  'Mythique',
  'Ultime',
  'Gardien',
  'Oracle',
  'Titan',
  'Sage Quantique',
  'Astre Majeur',
  'Conscience Galactique',
  'Maitre Absolu',
] as const;

export interface LevelDefinition {
  level: number;
  title: string;
  rank: 'Robot Debutant' | 'Robot Malin' | 'Robot Savant' | 'Robot Genie' | 'Robot Sage';
  xpRequired: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function xpStepForLevel(level: number): number {
  // Croissance progressive: chaque nouveau niveau coute un peu plus.
  return 150 + level * 35;
}

export function calculateMissionXP(stars: number, hintsUsed: number, difficulty: number): number {
  const safeStars = clamp(Math.floor(stars), 0, 3);
  if (safeStars === 0) {
    return 0;
  }

  const safeHints = clamp(Math.floor(hintsUsed), 0, 5);
  const safeDifficulty = clamp(Math.floor(difficulty), 1, 5);

  const baseXpByStars: Record<number, number> = {
    0: 0,
    1: 25,
    2: 50,
    3: 100,
  };
  const baseXp = baseXpByStars[safeStars] ?? 0;
  const difficultyMultiplier = 1 + (safeDifficulty - 1) * 0.2;
  const hintsPenalty = Math.max(0.25, 1 - safeHints * 0.15);

  return Math.max(0, Math.round(baseXp * difficultyMultiplier * hintsPenalty));
}

export function xpForLevel(level: number): number {
  const safeLevel = clamp(Math.floor(level), 1, MAX_LEVEL);
  if (safeLevel === 1) {
    return 0;
  }

  let total = 0;
  for (let nextLevel = 2; nextLevel <= safeLevel; nextLevel += 1) {
    total += xpStepForLevel(nextLevel);
  }
  return total;
}

export function levelFromXP(totalXP: number): number {
  const safeXp = Math.max(0, Math.floor(totalXP));
  let level = 1;

  for (let candidate = 2; candidate <= MAX_LEVEL; candidate += 1) {
    if (safeXp >= xpForLevel(candidate)) {
      level = candidate;
      continue;
    }
    break;
  }

  return level;
}

export const levelTable: LevelDefinition[] = Array.from({ length: MAX_LEVEL }, (_, index) => {
  const level = index + 1;
  const title = LEVEL_TITLES[index] ?? `Niveau ${level}`;

  let rank: LevelDefinition['rank'] = 'Robot Debutant';
  if (level >= 11) rank = 'Robot Malin';
  if (level >= 21) rank = 'Robot Savant';
  if (level >= 31) rank = 'Robot Genie';
  if (level >= 41) rank = 'Robot Sage';

  return {
    level,
    title,
    rank,
    xpRequired: xpForLevel(level),
  };
});
