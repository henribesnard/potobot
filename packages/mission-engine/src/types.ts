export type BlockType =
  | 'drag-and-drop'
  | 'grid-movement'
  | 'sequence-builder'
  | 'condition-builder'
  | 'loop-builder'
  | 'variable-manager'
  | 'ml-lab'
  | 'rl-lab'
  | 'free-form';

export type HintLevel = 0 | 1 | 2 | 3;
export type HintKind = 'none' | 'text' | 'visual' | 'solution';

export interface Hint {
  level: HintLevel;
  kind: HintKind;
  message: string;
  visualTarget?: string;
  solutionPreview?: unknown;
}

export type ValidationRuleType =
  | 'sequence'
  | 'dependencies'
  | 'grid-path'
  | 'scenario-map'
  | 'loop'
  | 'while-loop'
  | 'variable-update'
  | 'minimum-items'
  | 'custom';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export interface JsonObject {
  [key: string]: JsonValue;
}

export interface GridCell {
  x: number;
  y: number;
}

export type GridDirection = 'up' | 'down' | 'left' | 'right';

export interface GridPathConfig {
  width: number;
  height: number;
  start: GridCell;
  goal: GridCell;
  obstacles: GridCell[];
  minSteps?: number;
}

export interface ScenarioCase {
  input: string;
  expected: string;
}

export interface LoopConfig {
  expectedPattern: string[];
  expectedRepeat: number;
  allowExpandedSequence?: boolean;
}

export interface WhileLoopConfig {
  expectedCondition: string;
  expectedAction: string;
  expectedStopCondition?: string;
}

export interface VariableUpdateConfig {
  variableName: string;
  expectedExpression?: string;
  expectedDelta?: number;
  expectedValuePath?: string;
}

export interface MinimumItemsConfig {
  path: string;
  min: number;
}

export interface ValidationRule {
  id: string;
  type: ValidationRuleType;
  description: string;
  path?: string;
  sequence?: string[];
  dependencies?: Array<{ before: string; after: string }>;
  grid?: GridPathConfig;
  scenarios?: ScenarioCase[];
  loop?: LoopConfig;
  whileLoop?: WhileLoopConfig;
  variable?: VariableUpdateConfig;
  minimumItems?: MinimumItemsConfig;
  customValidator?: (solution: MissionSolution, context: ValidationContext) => ValidationRuleResult;
}

export interface MissionDefinition {
  id: string;
  galaxyId: number;
  planetId: number;
  missionId: number;
  title: string;
  type: BlockType;
  instructions: string[];
  initialState: MissionSolution;
  validationRules: ValidationRule[];
  hints: Hint[];
  maxScore: number;
  starThresholds: [number, number, number];
  estimatedDurationSec: number;
}

export interface ValidationContext {
  definition: MissionDefinition;
  actionHistory: UserAction[];
}

export interface ValidationRuleResult {
  passed: boolean;
  message: string;
  details?: Record<string, JsonValue>;
  scorePenalty?: number;
}

export interface ValidationResult {
  success: boolean;
  passedRules: string[];
  failedRules: string[];
  ruleResults: ValidationRuleResult[];
  feedback: string;
  visualFeedback: MissionFeedback;
}

export interface ScoreResult {
  score: number;
  stars: number;
  xpReward: number;
  breakdown: {
    baseScore: number;
    errorPenalty: number;
    hintMultiplier: number;
    hintPenalty: number;
    speedBonus: number;
    customPenalty: number;
  };
}

export interface MissionFeedback {
  status: 'success' | 'error' | 'completed';
  animation: 'dance' | 'grimace' | 'stars';
  sound: 'joy' | 'soft-error' | 'reward';
  confetti: boolean;
  vibration: boolean;
}

export interface MissionState {
  loaded: boolean;
  definitionId: string | null;
  solution: MissionSolution;
  actionHistory: UserAction[];
  errors: number;
  hintsUsed: HintLevel[];
  startedAt: number | null;
  completedAt: number | null;
  attempts: number;
  lastValidation: ValidationResult | null;
  customScorePenalty: number;
}

export type MissionSolution = JsonObject;

export type UserAction =
  | { type: 'set-solution'; payload: MissionSolution }
  | { type: 'set-sequence'; sequence: string[] }
  | { type: 'set-grid-path'; path: GridDirection[] }
  | { type: 'set-conditions'; conditions: Record<string, string> }
  | { type: 'set-loop'; pattern: string[]; repeat: number; expanded?: string[]; useLoop?: boolean }
  | { type: 'set-while-loop'; condition: string; action: string; stopCondition?: string }
  | { type: 'set-variable'; name: string; value: JsonPrimitive }
  | { type: 'append-free-block'; block: string }
  | { type: 'set-custom-penalty'; penalty: number }
  | { type: 'custom'; payload: MissionSolution };

export interface SerializableMissionDefinition {
  id: string;
  galaxyId: number;
  planetId: number;
  missionId: number;
  title: string;
  type: BlockType;
  instructions: string[];
  initialState: MissionSolution;
  validationRules: Array<Omit<ValidationRule, 'customValidator'>>;
  hints: Hint[];
  maxScore: number;
  starThresholds: [number, number, number];
  estimatedDurationSec: number;
}
