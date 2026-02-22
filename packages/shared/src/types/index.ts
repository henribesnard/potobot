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
