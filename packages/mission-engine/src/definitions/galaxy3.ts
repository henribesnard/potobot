import type { MissionDefinition, MissionSolution, ValidationRuleResult } from '../types';

function asObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function getRlPayload(solution: MissionSolution): Record<string, unknown> {
  return asObject(solution.rl);
}

function numberField(source: Record<string, unknown>, key: string, fallback: number = 0): number {
  const value = source[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function booleanField(
  source: Record<string, unknown>,
  key: string,
  fallback: boolean = false,
): boolean {
  const value = source[key];
  return typeof value === 'boolean' ? value : fallback;
}

function stringField(source: Record<string, unknown>, key: string, fallback: string = ''): string {
  const value = source[key];
  return typeof value === 'string' ? value : fallback;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((entry): entry is string => typeof entry === 'string');
}

function makeHints(
  textHint: string,
  visualHint: string,
  solutionPreview: MissionSolution,
): MissionDefinition['hints'] {
  return [
    { level: 0, kind: 'none', message: 'Essaie encore sans indice pour garder le score max.' },
    { level: 1, kind: 'text', message: textHint },
    { level: 2, kind: 'visual', message: 'Observe la zone surlignee.', visualTarget: visualHint },
    { level: 3, kind: 'solution', message: 'Voici une strategie possible.', solutionPreview },
  ];
}

function firstLessonRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const positiveRewardsGiven = numberField(rl, 'positiveRewardsGiven');
  const treasureReachedCount = numberField(rl, 'treasureReachedCount');
  const improvedPolicy = booleanField(rl, 'improvedPolicy');

  return {
    passed: positiveRewardsGiven >= 10 && treasureReachedCount >= 1 && improvedPolicy,
    message:
      positiveRewardsGiven >= 10 && treasureReachedCount >= 1 && improvedPolicy
        ? 'PotoBot apprend grace aux recompenses positives.'
        : 'Donne au moins 10 recompenses utiles et verifie que PotoBot atteint le tresor.',
  };
}

function badRewardsRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const negativeAlignment = booleanField(rl, 'negativeAlignment');
  const movesAwayFromTreasure = numberField(rl, 'movesAwayFromTreasure');

  return {
    passed: negativeAlignment && movesAwayFromTreasure >= 5,
    message:
      negativeAlignment && movesAwayFromTreasure >= 5
        ? 'PotoBot suit bien les mauvaises recompenses (exemple pedagogique).'
        : 'Montre que de mauvaises recompenses produisent un mauvais comportement.',
  };
}

function pointsSystemRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const rewardConfig = asObject(rl.rewardConfig);
  const treasureReward = numberField(rewardConfig, 'treasure');
  const moveReward = numberField(rewardConfig, 'move');
  const wallPenalty = numberField(rewardConfig, 'wall');
  const strategyChanged = booleanField(rl, 'strategyChanged');
  const avoidWalls = booleanField(rl, 'avoidWalls');

  return {
    passed:
      treasureReward > 0 && moveReward >= 0 && wallPenalty <= -5 && strategyChanged && avoidWalls,
    message:
      treasureReward > 0 && moveReward >= 0 && wallPenalty <= -5 && strategyChanged && avoidWalls
        ? 'Le systeme de points change la strategie comme attendu.'
        : 'Definis un systeme de points coherent et observe un changement de strategie.',
  };
}

function trainerProjectRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const mazeSaved = booleanField(rl, 'mazeSaved');
  const difficultyLevels = numberField(rl, 'difficultyLevels');
  const converged = booleanField(rl, 'converged');

  return {
    passed: mazeSaved && difficultyLevels >= 3 && converged,
    message:
      mazeSaved && difficultyLevels >= 3 && converged
        ? 'Projet dresseur valide sur 3 niveaux.'
        : 'Sauvegarde un labyrinthe, ajoute 3 niveaux et entraine jusqu a convergence.',
  };
}

function patienceRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const patience = numberField(rl, 'patience');
  const chosenPath = stringField(rl, 'chosenPath');
  const expectedPath = patience >= 0.5 ? 'long' : 'short';

  return {
    passed: chosenPath === expectedPath,
    message:
      chosenPath === expectedPath
        ? 'La strategie correspond bien au niveau de patience.'
        : 'Avec faible patience: chemin court. Avec forte patience: chemin long.',
  };
}

function dangerRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const avoidedPenalties = booleanField(rl, 'avoidedPenalties');
  const safePathLength = numberField(rl, 'safePathLength');

  return {
    passed: avoidedPenalties && safePathLength >= 4,
    message:
      avoidedPenalties && safePathLength >= 4
        ? 'PotoBot contourne les zones dangereuses.'
        : 'Le chemin doit eviter les penalites negatives.',
  };
}

function memoryRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const qCellsFilled = numberField(rl, 'qCellsFilled');
  const episodesRun = numberField(rl, 'episodesRun');
  const optimalPathFound = booleanField(rl, 'optimalPathFound');

  return {
    passed: qCellsFilled >= 10 && episodesRun >= 10 && optimalPathFound,
    message:
      qCellsFilled >= 10 && episodesRun >= 10 && optimalPathFound
        ? 'La memoire de la Q-Table est bien remplie.'
        : 'Lance plusieurs episodes jusqu a obtenir une politique optimale.',
  };
}

function raceProjectRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const levelsPlayed = numberField(rl, 'levelsPlayed');
  const metricsRecorded = booleanField(rl, 'metricsRecorded');

  return {
    passed: levelsPlayed >= 3 && metricsRecorded,
    message:
      levelsPlayed >= 3 && metricsRecorded
        ? 'Grande course validee sur 3 niveaux avec metriques.'
        : 'Joue les 3 niveaux et enregistre les metriques de convergence.',
  };
}

function unfairRobotRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const biasedDistribution = booleanField(rl, 'biasedDistribution');
  const rebalancedDistribution = booleanField(rl, 'rebalancedDistribution');

  return {
    passed: biasedDistribution && rebalancedDistribution,
    message:
      biasedDistribution && rebalancedDistribution
        ? 'Tu as identifie puis corrige l injustice du systeme.'
        : 'Montre d abord le biais, puis corrige-le avec un nouveau systeme de recompenses.',
  };
}

function responsibilityQuizRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const answers = stringArray(rl.answers);
  const responsesSaved = booleanField(rl, 'responsesSaved');

  return {
    passed: answers.length >= 3 && responsesSaved,
    message:
      answers.length >= 3 && responsesSaved
        ? 'Les 3 questions de responsabilite sont completees.'
        : 'Complete les 3 questions et enregistre les reponses.',
  };
}

function benevolentRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const juryQuestionsAsked = numberField(rl, 'juryQuestionsAsked');
  const validated = booleanField(rl, 'validated');

  return {
    passed: juryQuestionsAsked >= 3 && validated,
    message:
      juryQuestionsAsked >= 3 && validated
        ? 'Le jury valide ton IA bienveillante.'
        : 'Reponds aux 3 questions du jury pour valider la mission.',
  };
}

function responsibleProjectRule(solution: MissionSolution): ValidationRuleResult {
  const rl = getRlPayload(solution);
  const posterSections = numberField(rl, 'posterSections');
  const celebrationTriggered = booleanField(rl, 'celebrationTriggered');

  return {
    passed: posterSections >= 3 && celebrationTriggered,
    message:
      posterSections >= 3 && celebrationTriggered
        ? 'Projet final complete avec celebration de fin de parcours.'
        : 'Le poster doit contenir au moins 3 sections et declencher la celebration.',
  };
}

export const galaxy3MissionDefinitions: MissionDefinition[] = [
  {
    id: 'g3-p31-m1',
    galaxyId: 3,
    planetId: 31,
    missionId: 1,
    title: 'La premiere lecon',
    type: 'rl-lab',
    instructions: [
      'Recompense les bonnes directions de PotoBot.',
      'Observe son apprentissage progressif vers le tresor.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'first-lesson',
        type: 'custom',
        description: 'Validation des recompenses positives',
        customValidator: firstLessonRule,
      },
    ],
    hints: makeHints('Mets une recompense quand PotoBot se rapproche du tresor.', 'rl-grid', {
      rl: { positiveRewardsGiven: 12, treasureReachedCount: 2, improvedPolicy: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 210,
  },
  {
    id: 'g3-p31-m2',
    galaxyId: 3,
    planetId: 31,
    missionId: 2,
    title: 'Les mauvaises recompenses',
    type: 'rl-lab',
    instructions: [
      'Teste des recompenses volontairement mauvaises.',
      'Observe le comportement inverse de PotoBot.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'bad-rewards',
        type: 'custom',
        description: 'Validation du contre-exemple',
        customValidator: badRewardsRule,
      },
    ],
    hints: makeHints('Si tu recompenses une mauvaise action, elle sera repetee.', 'reward-editor', {
      rl: { negativeAlignment: true, movesAwayFromTreasure: 7 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g3-p31-m3',
    galaxyId: 3,
    planetId: 31,
    missionId: 3,
    title: 'Le systeme de points',
    type: 'rl-lab',
    instructions: [
      'Definis les recompenses de tresor, deplacement et mur.',
      'Observe comment la strategie change.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'points-system',
        type: 'custom',
        description: 'Validation systeme de points',
        customValidator: pointsSystemRule,
      },
    ],
    hints: makeHints('Un gros malus mur force PotoBot a eviter les risques.', 'reward-editor', {
      rl: {
        rewardConfig: { treasure: 10, move: 1, wall: -10 },
        strategyChanged: true,
        avoidWalls: true,
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
  {
    id: 'g3-p31-m4',
    galaxyId: 3,
    planetId: 31,
    missionId: 4,
    title: 'Mon dresseur de robot',
    type: 'rl-lab',
    instructions: [
      'Cree un labyrinthe personnalise avec 3 niveaux.',
      'Entraine PotoBot jusqu a convergence.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'trainer-project',
        type: 'custom',
        description: 'Validation projet dresseur',
        customValidator: trainerProjectRule,
      },
    ],
    hints: makeHints(
      'Un bon projet combine labyrinthe sauvegarde et entrainement complet.',
      'maze-editor',
      {
        rl: { mazeSaved: true, difficultyLevels: 3, converged: true },
      },
    ),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 320,
  },
  {
    id: 'g3-p32-m1',
    galaxyId: 3,
    planetId: 32,
    missionId: 1,
    title: 'Le piege de la recompense facile',
    type: 'rl-lab',
    instructions: ['Ajuste la patience de PotoBot.', 'Compare chemin court et chemin long.'],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'patience-path',
        type: 'custom',
        description: 'Validation impact patience',
        customValidator: patienceRule,
      },
    ],
    hints: makeHints(
      'Patience faible = court terme. Patience elevee = long terme.',
      'training-controls',
      {
        rl: { patience: 0.8, chosenPath: 'long' },
      },
    ),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g3-p32-m2',
    galaxyId: 3,
    planetId: 32,
    missionId: 2,
    title: 'Eviter le danger',
    type: 'rl-lab',
    instructions: ['Fais contourner les zones a penalite.', 'Observe la heatmap de risque.'],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'avoid-danger',
        type: 'custom',
        description: 'Validation evitement penalites',
        customValidator: dangerRule,
      },
    ],
    hints: makeHints('Le meilleur chemin nest pas toujours le plus court.', 'rl-grid', {
      rl: { avoidedPenalties: true, safePathLength: 6 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 210,
  },
  {
    id: 'g3-p32-m3',
    galaxyId: 3,
    planetId: 32,
    missionId: 3,
    title: 'La memoire de l agent',
    type: 'rl-lab',
    instructions: [
      'Observe la Q-Table se remplir episode par episode.',
      'Atteins une politique claire dans les cases.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'agent-memory',
        type: 'custom',
        description: 'Validation remplissage Q-Table',
        customValidator: memoryRule,
      },
    ],
    hints: makeHints('Lance plusieurs episodes pour stabiliser les fleches.', 'qtable-view', {
      rl: { qCellsFilled: 14, episodesRun: 15, optimalPathFound: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
  {
    id: 'g3-p32-m4',
    galaxyId: 3,
    planetId: 32,
    missionId: 4,
    title: 'La grande course',
    type: 'rl-lab',
    instructions: ['Teste 3 niveaux de difficulte.', 'Enregistre episodes, score et convergence.'],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'race-project',
        type: 'custom',
        description: 'Validation grande course',
        customValidator: raceProjectRule,
      },
    ],
    hints: makeHints('Il faut des metriques pour comparer les niveaux.', 'reward-graph', {
      rl: { levelsPlayed: 3, metricsRecorded: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 320,
  },
  {
    id: 'g3-p33-m1',
    galaxyId: 3,
    planetId: 33,
    missionId: 1,
    title: 'Le robot injuste',
    type: 'rl-lab',
    instructions: [
      'Observe un comportement injuste puis corrige-le.',
      'Reprogramme les recompenses pour l equite.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'unfair-robot',
        type: 'custom',
        description: 'Validation correction injustice',
        customValidator: unfairRobotRule,
      },
    ],
    hints: makeHints('Ajoute un bonus pour les robots rarement servis.', 'reward-editor', {
      rl: { biasedDistribution: true, rebalancedDistribution: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 230,
  },
  {
    id: 'g3-p33-m2',
    galaxyId: 3,
    planetId: 33,
    missionId: 2,
    title: 'Qui decide ?',
    type: 'rl-lab',
    instructions: [
      'Reponds aux 3 questions de responsabilite IA.',
      'Discute les causes et les solutions possibles.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'responsibility-quiz',
        type: 'custom',
        description: 'Validation QCM responsabilite',
        customValidator: responsibilityQuizRule,
      },
    ],
    hints: makeHints('Les donnees et les choix humains jouent un role central.', 'quiz-panel', {
      rl: { answers: ['programmeur', 'donnees_variees', 'pas_mechant'], responsesSaved: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 170,
  },
  {
    id: 'g3-p33-m3',
    galaxyId: 3,
    planetId: 33,
    missionId: 3,
    title: 'L IA bienveillante',
    type: 'rl-lab',
    instructions: [
      'Definis un systeme de recompenses equitable.',
      'Passe la validation du jury de 3 robots.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'benevolent-ia',
        type: 'custom',
        description: 'Validation du jury',
        customValidator: benevolentRule,
      },
    ],
    hints: makeHints('Le jury demande des preuves de justice et de transparence.', 'jury-panel', {
      rl: { juryQuestionsAsked: 3, validated: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 250,
  },
  {
    id: 'g3-p33-m4',
    galaxyId: 3,
    planetId: 33,
    missionId: 4,
    title: 'Mon IA responsable',
    type: 'rl-lab',
    instructions: [
      'Cree le poster final de ton IA responsable.',
      'Complete au moins 3 sections et lance la celebration.',
    ],
    initialState: { rl: {} },
    validationRules: [
      {
        id: 'responsible-project',
        type: 'custom',
        description: 'Validation poster final',
        customValidator: responsibleProjectRule,
      },
    ],
    hints: makeHints('Sections attendues: choix, erreurs, corrections.', 'poster-builder', {
      rl: { posterSections: 3, celebrationTriggered: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 300,
  },
];
