import type {
  GridCell,
  GridDirection,
  MissionDefinition,
  MissionSolution,
  ValidationContext,
  ValidationResult,
  ValidationRule,
  ValidationRuleResult,
} from './types';

function getValueAtPath(source: MissionSolution, path?: string): unknown {
  if (!path) {
    return source;
  }

  return path.split('.').reduce<unknown>((current, segment) => {
    if (!current || typeof current !== 'object' || Array.isArray(current)) {
      return undefined;
    }

    return (current as Record<string, unknown>)[segment];
  }, source);
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string');
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  return null;
}

function cellsEqual(a: GridCell, b: GridCell): boolean {
  return a.x === b.x && a.y === b.y;
}

function isBlocked(cell: GridCell, obstacles: GridCell[]): boolean {
  return obstacles.some((obstacle) => cellsEqual(obstacle, cell));
}

function moveCell(cell: GridCell, direction: GridDirection): GridCell {
  if (direction === 'up') return { x: cell.x, y: cell.y - 1 };
  if (direction === 'down') return { x: cell.x, y: cell.y + 1 };
  if (direction === 'left') return { x: cell.x - 1, y: cell.y };
  return { x: cell.x + 1, y: cell.y };
}

function validateSequenceRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  const expected = rule.sequence ?? [];
  const current = toStringArray(getValueAtPath(solution, rule.path ?? 'sequence'));

  const passed =
    expected.length === current.length &&
    expected.every((value, index) => current[index] === value);

  return {
    passed,
    message: passed
      ? 'La sequence est correcte.'
      : `Sequence invalide: attendu ${expected.join(' -> ')}, recu ${current.join(' -> ')}.`,
    details: {
      expected: expected.join(','),
      current: current.join(','),
    },
  };
}

function validateDependenciesRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  const sequence = toStringArray(getValueAtPath(solution, rule.path ?? 'sequence'));
  const dependencies = rule.dependencies ?? [];

  const failures = dependencies.filter((dependency) => {
    const beforeIndex = sequence.indexOf(dependency.before);
    const afterIndex = sequence.indexOf(dependency.after);
    return beforeIndex < 0 || afterIndex < 0 || beforeIndex >= afterIndex;
  });

  return {
    passed: failures.length === 0,
    message:
      failures.length === 0
        ? 'Les dependances sont respectees.'
        : `Dependances non respecte es: ${failures
            .map((failure) => `${failure.before} avant ${failure.after}`)
            .join(' | ')}.`,
  };
}

function validateGridPathRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  if (!rule.grid) {
    return { passed: false, message: 'Configuration de grille manquante.' };
  }

  const path = toStringArray(getValueAtPath(solution, rule.path ?? 'path')).filter(
    (direction): direction is GridDirection =>
      direction === 'up' || direction === 'down' || direction === 'left' || direction === 'right',
  );

  let position: GridCell = { ...rule.grid.start };
  let collision = false;
  let outOfBounds = false;

  for (const direction of path) {
    const nextPosition = moveCell(position, direction);
    const isOutside =
      nextPosition.x < 0 ||
      nextPosition.y < 0 ||
      nextPosition.x >= rule.grid.width ||
      nextPosition.y >= rule.grid.height;
    if (isOutside) {
      outOfBounds = true;
      break;
    }

    if (isBlocked(nextPosition, rule.grid.obstacles)) {
      collision = true;
      break;
    }

    position = nextPosition;
  }

  const reachedGoal = cellsEqual(position, rule.grid.goal);
  const enoughSteps = path.length >= (rule.grid.minSteps ?? 0);
  const passed = !collision && !outOfBounds && reachedGoal && enoughSteps;

  return {
    passed,
    message: passed
      ? 'Le chemin est valide.'
      : collision
        ? 'Collision detectee avec un obstacle.'
        : outOfBounds
          ? 'Le chemin sort de la grille.'
          : !reachedGoal
            ? "PotoBot n'atteint pas la porte."
            : 'Le chemin est trop court.',
  };
}

function validateScenarioMapRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  const mappingValue = getValueAtPath(solution, rule.path ?? 'conditions');
  const mapping =
    mappingValue && typeof mappingValue === 'object' && !Array.isArray(mappingValue)
      ? (mappingValue as Record<string, unknown>)
      : {};
  const scenarios = rule.scenarios ?? [];

  const failedScenarios = scenarios.filter(
    (scenario) => mapping[scenario.input] !== scenario.expected,
  );

  return {
    passed: failedScenarios.length === 0,
    message:
      failedScenarios.length === 0
        ? 'Toutes les conditions passent les scenarios.'
        : `Scenarios invalides: ${failedScenarios
            .map((scenario) => `${scenario.input} -> ${scenario.expected}`)
            .join(' | ')}.`,
  };
}

function arraysEqual(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((value, index) => right[index] === value);
}

function validateLoopRule(rule: ValidationRule, solution: MissionSolution): ValidationRuleResult {
  if (!rule.loop) {
    return { passed: false, message: 'Configuration de boucle manquante.' };
  }

  const loopValue = getValueAtPath(solution, rule.path ?? 'loop');
  const loop =
    loopValue && typeof loopValue === 'object' && !Array.isArray(loopValue)
      ? (loopValue as Record<string, unknown>)
      : {};

  const pattern = toStringArray(loop.pattern);
  const expanded = toStringArray(loop.expanded);
  const repeat = toNumber(loop.repeat) ?? 0;
  const expectedPattern = rule.loop.expectedPattern;
  const expectedRepeat = rule.loop.expectedRepeat;

  const patternMatches = arraysEqual(pattern, expectedPattern);
  const repeatMatches = repeat === expectedRepeat;

  const expandedMatches =
    rule.loop.allowExpandedSequence === true
      ? arraysEqual(expanded, Array(expectedRepeat).fill(expectedPattern).flat())
      : true;

  const passed = patternMatches && repeatMatches && expandedMatches;

  return {
    passed,
    message: passed
      ? 'La boucle est correcte.'
      : 'La boucle ne correspond pas au pattern ou au nombre de repetitions attendu.',
  };
}

function validateWhileLoopRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  if (!rule.whileLoop) {
    return { passed: false, message: 'Configuration while manquante.' };
  }

  const whileValue = getValueAtPath(solution, rule.path ?? 'whileLoop');
  const whileLoop =
    whileValue && typeof whileValue === 'object' && !Array.isArray(whileValue)
      ? (whileValue as Record<string, unknown>)
      : {};

  const condition = typeof whileLoop.condition === 'string' ? whileLoop.condition : '';
  const action = typeof whileLoop.action === 'string' ? whileLoop.action : '';
  const stopCondition = typeof whileLoop.stopCondition === 'string' ? whileLoop.stopCondition : '';

  const conditionMatches = condition === rule.whileLoop.expectedCondition;
  const actionMatches = action === rule.whileLoop.expectedAction;
  const stopMatches =
    !rule.whileLoop.expectedStopCondition || stopCondition === rule.whileLoop.expectedStopCondition;

  return {
    passed: conditionMatches && actionMatches && stopMatches,
    message:
      conditionMatches && actionMatches && stopMatches
        ? 'Boucle while valide.'
        : 'Boucle while invalide.',
  };
}

function validateVariableRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  if (!rule.variable) {
    return { passed: false, message: 'Configuration variable manquante.' };
  }

  const variableValue = getValueAtPath(solution, rule.path ?? 'variables');
  const variables =
    variableValue && typeof variableValue === 'object' && !Array.isArray(variableValue)
      ? (variableValue as Record<string, unknown>)
      : {};

  const target = variables[rule.variable.variableName];

  let passed = true;

  if (rule.variable.expectedExpression !== undefined) {
    passed = passed && target === rule.variable.expectedExpression;
  }

  if (rule.variable.expectedDelta !== undefined) {
    passed = passed && toNumber(target) === rule.variable.expectedDelta;
  }

  if (rule.variable.expectedValuePath) {
    const expected = getValueAtPath(solution, rule.variable.expectedValuePath);
    passed = passed && target === expected;
  }

  return {
    passed,
    message: passed ? 'Regle de variable valide.' : 'Regle de variable invalide.',
  };
}

function validateMinimumItemsRule(
  rule: ValidationRule,
  solution: MissionSolution,
): ValidationRuleResult {
  if (!rule.minimumItems) {
    return { passed: false, message: 'Configuration minimum-items manquante.' };
  }

  const target = getValueAtPath(solution, rule.minimumItems.path);
  const count = Array.isArray(target) ? target.length : 0;

  return {
    passed: count >= rule.minimumItems.min,
    message:
      count >= rule.minimumItems.min
        ? `Le minimum de ${rule.minimumItems.min} elements est atteint.`
        : `Ajoute au moins ${rule.minimumItems.min} elements.`,
  };
}

function validateRule(
  rule: ValidationRule,
  solution: MissionSolution,
  context: ValidationContext,
): ValidationRuleResult {
  if (rule.type === 'sequence') return validateSequenceRule(rule, solution);
  if (rule.type === 'dependencies') return validateDependenciesRule(rule, solution);
  if (rule.type === 'grid-path') return validateGridPathRule(rule, solution);
  if (rule.type === 'scenario-map') return validateScenarioMapRule(rule, solution);
  if (rule.type === 'loop') return validateLoopRule(rule, solution);
  if (rule.type === 'while-loop') return validateWhileLoopRule(rule, solution);
  if (rule.type === 'variable-update') return validateVariableRule(rule, solution);
  if (rule.type === 'minimum-items') return validateMinimumItemsRule(rule, solution);

  if (rule.customValidator) {
    return rule.customValidator(solution, context);
  }

  return { passed: false, message: `Aucune validation pour la regle ${rule.id}.` };
}

export function validateMissionSolution(
  definition: MissionDefinition,
  solution: MissionSolution,
  actionHistory: ValidationContext['actionHistory'],
): ValidationResult {
  const context: ValidationContext = {
    definition,
    actionHistory,
  };

  const ruleResults = definition.validationRules.map((rule) =>
    validateRule(rule, solution, context),
  );
  const failedRules = definition.validationRules
    .filter((_, index) => !ruleResults[index]?.passed)
    .map((rule) => rule.id);
  const passedRules = definition.validationRules
    .filter((_, index) => ruleResults[index]?.passed)
    .map((rule) => rule.id);

  const success = failedRules.length === 0;

  return {
    success,
    passedRules,
    failedRules,
    ruleResults,
    feedback: success
      ? 'Super ! Mission reussie.'
      : 'Certaines regles ne sont pas respectees. Essaie encore.',
    visualFeedback: success
      ? {
          status: 'success',
          animation: 'dance',
          sound: 'joy',
          confetti: true,
          vibration: false,
        }
      : {
          status: 'error',
          animation: 'grimace',
          sound: 'soft-error',
          confetti: false,
          vibration: true,
        },
  };
}

export function extractCustomPenalty(validationResult: ValidationResult): number {
  return validationResult.ruleResults.reduce(
    (total, result) => total + (result.scorePenalty ?? 0),
    0,
  );
}
