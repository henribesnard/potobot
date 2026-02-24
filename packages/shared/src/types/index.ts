export type PseudonymCategory = 'animals' | 'planets' | 'superheroes' | 'candies';

export interface PseudonymItem {
  id: string;
  label: string;
  category: PseudonymCategory;
  avatar: string;
}

export type StarterBotEyeShape = 'round' | 'square' | 'star' | 'zigzag' | 'triangle' | 'oval';

export interface StarterBot {
  id: string;
  name: string;
  color: string;
  description: string;
  eyeShape: StarterBotEyeShape;
}

export type MissionType = 'mission' | 'project';

export interface Mission {
  id: number;
  title: string;
  description: string;
  duration: number;
  type: MissionType;
  concepts: string[];
}

export interface Planet {
  id: number;
  title: string;
  subtitle: string;
  concept: string;
  icon: string;
  missions: Mission[];
}

export interface Galaxy {
  id: number;
  title: string;
  subtitle: string;
  color: string;
  planets: Planet[];
}

export type SkillNodeState = 'locked' | 'in_progress' | 'mastered';

export interface SkillNode {
  id: string;
  label: string;
  galaxyId: number;
  planetId: number;
  prereqs: string[];
}

export type InventoryItemType =
  | 'hat'
  | 'glasses'
  | 'antenna'
  | 'color'
  | 'expression'
  | 'dance'
  | 'background';

export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface InventoryItem {
  id: string;
  type: InventoryItemType;
  name: string;
  rarity: ItemRarity;
  unlockedBy: string;
  previewUrl: string;
}

export type AchievementCategory = 'progression' | 'mastery' | 'social' | 'fun';

export interface AchievementDefinition {
  code: string;
  title: string;
  description: string;
  iconUrl: string;
  xpReward: number;
  category: AchievementCategory;
}

export interface WeeklyChallenge {
  id: string;
  weekKey: string;
  title: string;
  description: string;
  skillId: string;
  durationMinutes: number;
  participationXp: number;
  completionXp: number;
  perfectXp: number;
}
