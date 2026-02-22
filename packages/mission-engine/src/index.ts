export { MissionEngine } from './engine';
export {
  galaxy1MissionDefinitions,
  getMissionDefinition,
  getMissionDefinitionByIds,
  getSerializableMissionDefinition,
} from './definitions/galaxy1';
export { galaxy2MissionDefinitions } from './definitions/galaxy2';
export { galaxy3MissionDefinitions } from './definitions/galaxy3';
export { computeScore, hintPenaltyMultiplier, scoreToStars, starsToXp } from './scoring';
export { extractCustomPenalty, validateMissionSolution } from './validators';
export type {
  BlockType,
  GridCell,
  GridDirection,
  Hint,
  HintKind,
  HintLevel,
  JsonObject,
  JsonPrimitive,
  JsonValue,
  MinimumItemsConfig,
  MissionDefinition,
  MissionFeedback,
  MissionSolution,
  MissionState,
  ScenarioCase,
  ScoreResult,
  SerializableMissionDefinition,
  UserAction,
  ValidationContext,
  ValidationResult,
  ValidationRule,
  ValidationRuleResult,
  ValidationRuleType,
} from './types';
