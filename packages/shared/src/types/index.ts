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
