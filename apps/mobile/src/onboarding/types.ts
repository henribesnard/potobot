import type { PseudonymCategory } from '@potobot/shared';

export type PseudonymMode = 'preset' | 'voice' | 'keyboard';
export type InitialLevel = 'beginner' | 'intermediate';

export interface OnboardingState {
  username: string;
  displayName: string;
  pseudonymMode: PseudonymMode;
  selectedCategory: PseudonymCategory;
  starterBotId: string;
  potobotName: string;
  initialLevel?: InitialLevel;
  age?: number;
  parentEmail?: string;
}
