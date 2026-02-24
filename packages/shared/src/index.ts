export { APP_NAME, VERSION } from './constants';
export { pseudonyms, pseudonymsByCategory } from './data/pseudonyms';
export { starterBots } from './data/starter-bots';
export { curriculum } from './data/curriculum';
export { skillTree } from './data/skill-tree';
export { achievements } from './data/achievements';
export { inventoryItems } from './data/inventory-items';
export { calculateMissionXP, xpForLevel, levelFromXP, levelTable, MAX_LEVEL } from './utils/xp';
export { streakXpMultiplier, updateDailyStreak } from './utils/streak';
export {
  evaluateAchievements,
  buildAchievementStatuses,
  type AchievementProgress,
  type AchievementStatus,
} from './utils/achievements';
export { generateWeeklyChallenge, weekKeyFromDate } from './utils/challenges';
export {
  isInventoryItemUnlocked,
  getUnlockedInventoryItems,
  type InventoryProgressSnapshot,
} from './utils/inventory';
export type {
  PseudonymCategory,
  PseudonymItem,
  StarterBot,
  StarterBotEyeShape,
  MissionType,
  Mission,
  Planet,
  Galaxy,
  SkillNode,
  SkillNodeState,
  InventoryItem,
  InventoryItemType,
  ItemRarity,
  AchievementDefinition,
  AchievementCategory,
  WeeklyChallenge,
} from './types';
