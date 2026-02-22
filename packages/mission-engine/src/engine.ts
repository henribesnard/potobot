import { computeScore } from './scoring';
import { extractCustomPenalty, validateMissionSolution } from './validators';
import type {
  Hint,
  HintLevel,
  JsonValue,
  MissionDefinition,
  MissionState,
  ScoreResult,
  UserAction,
  ValidationResult,
} from './types';

function cloneStateValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function assertMissionDefinition(definition: MissionDefinition): void {
  if (!definition.id.trim()) {
    throw new Error('MissionDefinition.id est obligatoire.');
  }

  if (!Array.isArray(definition.instructions) || definition.instructions.length === 0) {
    throw new Error('MissionDefinition.instructions doit contenir au moins une instruction.');
  }

  if (!Array.isArray(definition.validationRules) || definition.validationRules.length === 0) {
    throw new Error('MissionDefinition.validationRules doit contenir au moins une regle.');
  }

  if (!Array.isArray(definition.hints) || definition.hints.length === 0) {
    throw new Error('MissionDefinition.hints doit contenir au moins un indice.');
  }

  const [one, two, three] = definition.starThresholds;
  if (!(one <= two && two <= three)) {
    throw new Error('MissionDefinition.starThresholds doit etre croissant.');
  }

  if (definition.maxScore <= 0) {
    throw new Error('MissionDefinition.maxScore doit etre > 0.');
  }
}

function baseState(): MissionState {
  return {
    loaded: false,
    definitionId: null,
    solution: {},
    actionHistory: [],
    errors: 0,
    hintsUsed: [],
    startedAt: null,
    completedAt: null,
    attempts: 0,
    lastValidation: null,
    customScorePenalty: 0,
  };
}

function mergeSolution(
  previous: MissionState['solution'],
  nextPartial: MissionState['solution'],
): MissionState['solution'] {
  return {
    ...previous,
    ...nextPartial,
  };
}

export class MissionEngine {
  private definition: MissionDefinition | null = null;
  private state: MissionState = baseState();

  load(definition: MissionDefinition): void {
    assertMissionDefinition(definition);

    this.definition = definition;
    this.state = {
      ...baseState(),
      loaded: true,
      definitionId: definition.id,
      solution: cloneStateValue(definition.initialState),
      startedAt: Date.now(),
    };
  }

  getState(): MissionState {
    return cloneStateValue(this.state);
  }

  executeAction(action: UserAction): MissionState {
    if (!this.definition || !this.state.loaded) {
      throw new Error('Aucune mission chargee.');
    }

    if (action.type === 'set-solution') {
      this.state.solution = cloneStateValue(action.payload);
    } else if (action.type === 'set-sequence') {
      this.state.solution = mergeSolution(this.state.solution, { sequence: [...action.sequence] });
    } else if (action.type === 'set-grid-path') {
      this.state.solution = mergeSolution(this.state.solution, { path: [...action.path] });
    } else if (action.type === 'set-conditions') {
      this.state.solution = mergeSolution(this.state.solution, {
        conditions: cloneStateValue(action.conditions),
      });
    } else if (action.type === 'set-loop') {
      this.state.solution = mergeSolution(this.state.solution, {
        loop: {
          pattern: [...action.pattern],
          repeat: action.repeat,
          expanded: action.expanded ? [...action.expanded] : [],
          useLoop: action.useLoop ?? true,
        },
      });
    } else if (action.type === 'set-while-loop') {
      this.state.solution = mergeSolution(this.state.solution, {
        whileLoop: {
          condition: action.condition,
          action: action.action,
          stopCondition: action.stopCondition ?? null,
        },
      });
    } else if (action.type === 'set-variable') {
      const currentVariables =
        this.state.solution.variables && typeof this.state.solution.variables === 'object'
          ? (cloneStateValue(this.state.solution.variables) as Record<string, JsonValue>)
          : ({} as Record<string, JsonValue>);
      currentVariables[action.name] = action.value;
      this.state.solution = mergeSolution(this.state.solution, {
        variables: currentVariables,
      });
    } else if (action.type === 'append-free-block') {
      const currentSequence = Array.isArray(this.state.solution.sequence)
        ? [...this.state.solution.sequence]
        : [];
      currentSequence.push(action.block);
      this.state.solution = mergeSolution(this.state.solution, { sequence: currentSequence });
    } else if (action.type === 'set-custom-penalty') {
      this.state.customScorePenalty = Math.max(0, action.penalty);
    } else if (action.type === 'custom') {
      this.state.solution = mergeSolution(this.state.solution, cloneStateValue(action.payload));
    }

    this.state.actionHistory.push(cloneStateValue(action));
    return this.getState();
  }

  validate(): ValidationResult {
    if (!this.definition || !this.state.loaded) {
      throw new Error('Aucune mission chargee.');
    }

    const validationResult = validateMissionSolution(
      this.definition,
      this.state.solution,
      this.state.actionHistory,
    );
    const customPenalty = extractCustomPenalty(validationResult);

    this.state.lastValidation = validationResult.success
      ? {
          ...validationResult,
          visualFeedback: {
            status: 'completed',
            animation: 'stars',
            sound: 'reward',
            confetti: true,
            vibration: false,
          },
        }
      : validationResult;

    this.state.customScorePenalty = Math.max(this.state.customScorePenalty, customPenalty);
    this.state.attempts += 1;

    if (validationResult.success) {
      this.state.completedAt = Date.now();
    } else {
      this.state.errors += validationResult.failedRules.length;
    }

    return cloneStateValue(this.state.lastValidation);
  }

  getHint(level: HintLevel): Hint {
    if (!this.definition || !this.state.loaded) {
      throw new Error('Aucune mission chargee.');
    }

    if (level === 0) {
      return {
        level: 0,
        kind: 'none',
        message: 'Pas d indice pour le moment.',
      };
    }

    const hint = this.definition.hints.find((item) => item.level === level);
    const fallback = this.definition.hints[this.definition.hints.length - 1];

    const selectedHint = hint ?? fallback;
    if (!selectedHint) {
      throw new Error('Aucun indice configure.');
    }

    this.state.hintsUsed.push(level);
    return cloneStateValue(selectedHint);
  }

  setElapsedTime(seconds: number): void {
    if (!this.state.loaded || this.state.startedAt === null) {
      throw new Error('Aucune mission chargee.');
    }

    const safeSeconds = Math.max(0, seconds);
    this.state.startedAt = Date.now() - safeSeconds * 1000;
  }

  getScore(): ScoreResult {
    if (!this.definition || !this.state.loaded) {
      throw new Error('Aucune mission chargee.');
    }

    const validation =
      this.state.lastValidation ??
      validateMissionSolution(this.definition, this.state.solution, this.state.actionHistory);

    const completionReference = this.state.completedAt ?? (validation.success ? Date.now() : null);
    const completedInSec =
      this.state.startedAt !== null && completionReference !== null
        ? Math.round((completionReference - this.state.startedAt) / 1000)
        : null;

    const customPenalty = this.state.customScorePenalty + extractCustomPenalty(validation);

    return computeScore({
      definition: this.definition,
      errors: this.state.errors,
      hintsUsed: this.state.hintsUsed,
      completedInSec,
      validationSuccess: validation.success,
      customPenalty,
    });
  }
}
