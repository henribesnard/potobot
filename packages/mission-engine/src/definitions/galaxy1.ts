import type {
  MissionDefinition,
  MissionSolution,
  SerializableMissionDefinition,
  ValidationRuleResult,
} from '../types';
import { galaxy2MissionDefinitions } from './galaxy2';
import { galaxy3MissionDefinitions } from './galaxy3';

function makeHints(
  textHint: string,
  visualHint: string,
  solutionPreview: MissionSolution,
): MissionDefinition['hints'] {
  return [
    { level: 0, kind: 'none', message: 'Essaie encore sans indice pour garder le score max.' },
    { level: 1, kind: 'text', message: textHint },
    { level: 2, kind: 'visual', message: 'Observe la zone surlignée.', visualTarget: visualHint },
    { level: 3, kind: 'solution', message: 'Voici une solution pas a pas.', solutionPreview },
  ];
}

function missionKey(galaxyId: number, planetId: number, missionId: number): string {
  return `${galaxyId}-${planetId}-${missionId}`;
}

function gardenCustomRule(solution: MissionSolution): ValidationRuleResult {
  const loop =
    solution.loop && typeof solution.loop === 'object' && !Array.isArray(solution.loop)
      ? (solution.loop as Record<string, unknown>)
      : {};
  const sequence = Array.isArray(solution.sequence)
    ? solution.sequence.filter((item): item is string => typeof item === 'string')
    : [];

  const pattern = Array.isArray(loop.pattern)
    ? loop.pattern.filter((item): item is string => typeof item === 'string')
    : [];
  const repeat = typeof loop.repeat === 'number' ? loop.repeat : 0;
  const useLoop = loop.useLoop !== false;

  const elegantLoop = useLoop && pattern.length === 1 && pattern[0] === 'plant' && repeat === 8;
  if (elegantLoop) {
    return { passed: true, message: 'Boucle elegante valide.' };
  }

  const expandedSolution =
    !useLoop && sequence.length === 8 && sequence.every((action) => action === 'plant');
  if (expandedSolution) {
    return {
      passed: true,
      message: 'Solution valide, mais sans boucle.',
      scorePenalty: 20,
    };
  }

  return {
    passed: false,
    message: 'Utilise une boucle repete 8 fois ou une sequence complete de 8 plantations.',
  };
}

function scoreMissionCustomRule(solution: MissionSolution): ValidationRuleResult {
  const variables =
    solution.variables &&
    typeof solution.variables === 'object' &&
    !Array.isArray(solution.variables)
      ? (solution.variables as Record<string, unknown>)
      : {};

  const increment = variables.scoreIncrement;
  const collected = typeof variables.collectedFruits === 'number' ? variables.collectedFruits : 0;
  const finalScore = typeof variables.finalScore === 'number' ? variables.finalScore : -1;

  const passed = increment === 1 && finalScore === collected && collected >= 1;
  return {
    passed,
    message: passed
      ? 'La variable Score est bien incrementee.'
      : 'La regle Score += 1 ou le calcul final est incorrect.',
  };
}

function energyMissionCustomRule(solution: MissionSolution): ValidationRuleResult {
  const variables =
    solution.variables &&
    typeof solution.variables === 'object' &&
    !Array.isArray(solution.variables)
      ? (solution.variables as Record<string, unknown>)
      : {};
  const runDelta = variables.runDelta;
  const eatDelta = variables.eatDelta;
  const sleepDelta = variables.sleepDelta;
  const energyStart = typeof variables.energyStart === 'number' ? variables.energyStart : 10;
  const events = Array.isArray(variables.events)
    ? variables.events.filter((item): item is string => typeof item === 'string')
    : [];

  let energy = energyStart;
  for (const event of events) {
    if (event === 'run') energy -= 2;
    if (event === 'eat') energy += 5;
    if (event === 'sleep') energy += 10;
  }

  const expectedFinal = variables.finalEnergy;
  const gameOver = variables.gameOver;

  const rulesMatch = runDelta === -2 && eatDelta === 5 && sleepDelta === 10;
  const finalMatch = expectedFinal === energy;
  const gameOverMatch = gameOver === energy <= 0;

  return {
    passed: rulesMatch && finalMatch && gameOverMatch,
    message:
      rulesMatch && finalMatch && gameOverMatch
        ? "Les regles d'energie sont correctes."
        : "Les regles d'energie sont incorrectes.",
  };
}

function passwordMissionCustomRule(solution: MissionSolution): ValidationRuleResult {
  const variables =
    solution.variables &&
    typeof solution.variables === 'object' &&
    !Array.isArray(solution.variables)
      ? (solution.variables as Record<string, unknown>)
      : {};

  const password = typeof variables.password === 'string' ? variables.password : '';
  const input = typeof variables.input === 'string' ? variables.input : '';
  const onMatch = variables.onMatch;
  const onMismatch = variables.onMismatch;
  const expectedAction = input === password ? 'open' : 'block';
  const computedAction = input === password ? onMatch : onMismatch;

  const passed =
    password.length > 0 &&
    onMatch === 'open' &&
    onMismatch === 'block' &&
    computedAction === expectedAction;

  return {
    passed,
    message: passed
      ? 'La logique de mot de passe est valide.'
      : 'La logique de mot de passe est invalide.',
  };
}

function projectGuardCustomRule(solution: MissionSolution): ValidationRuleResult {
  const conditions = Array.isArray(solution.conditions)
    ? solution.conditions.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    passed: conditions.length >= 3,
    message:
      conditions.length >= 3
        ? 'Le robot gardien contient suffisamment de conditions.'
        : 'Ajoute au moins 3 conditions.',
  };
}

function patternProjectCustomRule(solution: MissionSolution): ValidationRuleResult {
  const loop =
    solution.loop && typeof solution.loop === 'object' && !Array.isArray(solution.loop)
      ? (solution.loop as Record<string, unknown>)
      : {};
  const pattern = Array.isArray(loop.pattern)
    ? loop.pattern.filter((item): item is string => typeof item === 'string')
    : [];
  const repeat = typeof loop.repeat === 'number' ? loop.repeat : 0;

  return {
    passed: pattern.length >= 1 && repeat >= 3,
    message:
      pattern.length >= 1 && repeat >= 3
        ? 'Le motif se repete correctement.'
        : 'Definis un motif puis repete-le au moins 3 fois.',
  };
}

function miniGameCustomRule(solution: MissionSolution): ValidationRuleResult {
  const variables =
    solution.variables &&
    typeof solution.variables === 'object' &&
    !Array.isArray(solution.variables)
      ? (solution.variables as Record<string, unknown>)
      : {};
  const hasScore =
    typeof variables.scoreVariable === 'string' && variables.scoreVariable.length > 0;
  const hasLoop = typeof variables.loopType === 'string' && variables.loopType.length > 0;
  const hasEnd = typeof variables.endCondition === 'string' && variables.endCondition.length > 0;

  return {
    passed: hasScore && hasLoop && hasEnd,
    message:
      hasScore && hasLoop && hasEnd
        ? 'Mini-jeu valide.'
        : 'Le mini-jeu doit contenir score, boucle et condition de fin.',
  };
}

export const galaxy1MissionDefinitions: MissionDefinition[] = [
  {
    id: 'g1-p11-m1',
    galaxyId: 1,
    planetId: 11,
    missionId: 1,
    title: 'Reveille PotoBot',
    type: 'sequence-builder',
    instructions: [
      'Place les actions du matin dans le bon ordre.',
      'PotoBot doit etre pret avant de sortir.',
    ],
    initialState: { sequence: [] },
    validationRules: [
      {
        id: 'wake-sequence',
        type: 'sequence',
        description: 'Verifier la routine du matin',
        sequence: ['wake_up', 'wash', 'eat', 'dress', 'brush_teeth'],
      },
    ],
    hints: makeHints('Commence toujours par Se lever.', 'timeline-slot-1', {
      sequence: ['wake_up', 'wash', 'eat', 'dress', 'brush_teeth'],
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 120,
  },
  {
    id: 'g1-p11-m2',
    galaxyId: 1,
    planetId: 11,
    missionId: 2,
    title: 'Guide PotoBot jusqu a la porte',
    type: 'grid-movement',
    instructions: [
      'Construis un chemin de fleches sur la grille.',
      'Evite les murs et atteins la porte.',
    ],
    initialState: { path: [] },
    validationRules: [
      {
        id: 'grid-goal',
        type: 'grid-path',
        description: 'Atteindre la porte sans collision',
        grid: {
          width: 5,
          height: 5,
          start: { x: 0, y: 4 },
          goal: { x: 4, y: 0 },
          obstacles: [
            { x: 1, y: 4 },
            { x: 1, y: 3 },
            { x: 2, y: 3 },
            { x: 3, y: 1 },
          ],
          minSteps: 4,
        },
      },
    ],
    hints: makeHints('Monte d abord pour contourner les murs.', 'grid-world', {
      path: ['up', 'up', 'up', 'right', 'right', 'up', 'right', 'right'],
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 150,
  },
  {
    id: 'g1-p11-m3',
    galaxyId: 1,
    planetId: 11,
    missionId: 3,
    title: 'Fabrique une pizza',
    type: 'sequence-builder',
    instructions: [
      'Respecte les etapes de fabrication.',
      'Certaines actions dependent des precedentes.',
    ],
    initialState: { sequence: [] },
    validationRules: [
      {
        id: 'pizza-dependencies',
        type: 'dependencies',
        description: 'Verifier les dependances de recette',
        dependencies: [
          { before: 'spread_dough', after: 'add_sauce' },
          { before: 'add_sauce', after: 'add_cheese' },
          { before: 'add_cheese', after: 'add_toppings' },
          { before: 'add_toppings', after: 'bake' },
          { before: 'bake', after: 'slice' },
        ],
      },
    ],
    hints: makeHints('La pate doit arriver avant la sauce.', 'pizza-worktop', {
      sequence: ['spread_dough', 'add_sauce', 'add_cheese', 'add_toppings', 'bake', 'slice'],
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g1-p11-m4',
    galaxyId: 1,
    planetId: 11,
    missionId: 4,
    title: 'Cree ta matinee parfaite',
    type: 'free-form',
    instructions: [
      'Construis ta routine de 5 a 8 actions.',
      'Pas de bonne reponse unique, sois creatif.',
    ],
    initialState: { sequence: [] },
    validationRules: [
      {
        id: 'free-min-actions',
        type: 'minimum-items',
        description: 'Verifier le nombre minimal de blocs',
        minimumItems: { path: 'sequence', min: 5 },
      },
    ],
    hints: makeHints('Commence avec reveil, toilette, repas.', 'free-sequence', {
      sequence: ['wake_up', 'wash', 'eat', 'dress', 'play'],
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
  {
    id: 'g1-p12-m1',
    galaxyId: 1,
    planetId: 12,
    missionId: 1,
    title: 'La meteo de PotoBot',
    type: 'condition-builder',
    instructions: ['Relie chaque meteo a la bonne action.', 'Teste pluie, soleil et neige.'],
    initialState: { conditions: {} },
    validationRules: [
      {
        id: 'weather-scenarios',
        type: 'scenario-map',
        description: 'Verifier meteo -> action',
        scenarios: [
          { input: 'rain', expected: 'umbrella' },
          { input: 'sun', expected: 'glasses' },
          { input: 'snow', expected: 'coat' },
        ],
      },
    ],
    hints: makeHints('Pluie = parapluie, Soleil = lunettes.', 'condition-weather', {
      conditions: { rain: 'umbrella', sun: 'glasses', snow: 'coat' },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 150,
  },
  {
    id: 'g1-p12-m2',
    galaxyId: 1,
    planetId: 12,
    missionId: 2,
    title: 'Le gardien de la porte',
    type: 'condition-builder',
    instructions: ['Programme la logique de cle.', 'Autorise uniquement la cle rouge.'],
    initialState: { conditions: {} },
    validationRules: [
      {
        id: 'key-scenarios',
        type: 'scenario-map',
        description: 'Verifier la bonne cle',
        scenarios: [
          { input: 'red_key', expected: 'open' },
          { input: 'blue_key', expected: 'deny' },
          { input: 'no_key', expected: 'deny' },
        ],
      },
    ],
    hints: makeHints('Une seule cle ouvre la porte.', 'condition-door', {
      conditions: { red_key: 'open', blue_key: 'deny', no_key: 'deny' },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 170,
  },
  {
    id: 'g1-p12-m3',
    galaxyId: 1,
    planetId: 12,
    missionId: 3,
    title: 'Le tri du frigo',
    type: 'condition-builder',
    instructions: ['Trie fruits, legumes, autres.', 'Utilise SI / SINON SI / SINON.'],
    initialState: { conditions: {} },
    validationRules: [
      {
        id: 'fridge-scenarios',
        type: 'scenario-map',
        description: 'Verifier le tri',
        scenarios: [
          { input: 'fruit', expected: 'fruit_bin' },
          { input: 'vegetable', expected: 'vegetable_bin' },
          { input: 'other', expected: 'trash' },
        ],
      },
    ],
    hints: makeHints('Commence par les categories les plus evidentes.', 'condition-fridge', {
      conditions: { fruit: 'fruit_bin', vegetable: 'vegetable_bin', other: 'trash' },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g1-p12-m4',
    galaxyId: 1,
    planetId: 12,
    missionId: 4,
    title: 'Mon robot gardien',
    type: 'free-form',
    instructions: ['Cree au moins 3 conditions.', 'Teste ton robot avec differents visiteurs.'],
    initialState: { conditions: [] },
    validationRules: [
      {
        id: 'project-guard-conditions',
        type: 'custom',
        description: 'Verifier le nombre minimal de conditions',
        customValidator: projectGuardCustomRule,
      },
    ],
    hints: makeHints('Ajoute une condition pour chaque type de visiteur.', 'condition-project', {
      conditions: ['if_friend_open', 'if_unknown_alert', 'if_parent_open'],
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
  {
    id: 'g1-p13-m1',
    galaxyId: 1,
    planetId: 13,
    missionId: 1,
    title: 'La danse de PotoBot',
    type: 'loop-builder',
    instructions: ['Cree un pattern de danse.', 'Repete la choregraphie 3 fois.'],
    initialState: { loop: { pattern: [], repeat: 1, expanded: [] } },
    validationRules: [
      {
        id: 'dance-loop',
        type: 'loop',
        description: 'Verifier pattern et repetitions',
        loop: {
          expectedPattern: ['arms', 'legs', 'head'],
          expectedRepeat: 3,
          allowExpandedSequence: true,
        },
      },
    ],
    hints: makeHints('Le pattern comporte 3 mouvements.', 'loop-dance', {
      loop: {
        pattern: ['arms', 'legs', 'head'],
        repeat: 3,
        expanded: ['arms', 'legs', 'head', 'arms', 'legs', 'head', 'arms', 'legs', 'head'],
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 160,
  },
  {
    id: 'g1-p13-m2',
    galaxyId: 1,
    planetId: 13,
    missionId: 2,
    title: 'Planter le jardin',
    type: 'loop-builder',
    instructions: ['Plante 8 graines.', 'La boucle est recommandee pour un meilleur score.'],
    initialState: { loop: { pattern: [], repeat: 1, useLoop: true }, sequence: [] },
    validationRules: [
      {
        id: 'garden-loop',
        type: 'custom',
        description: 'Verifier boucle ou sequence complete',
        customValidator: gardenCustomRule,
      },
    ],
    hints: makeHints('Repete "planter" exactement 8 fois.', 'loop-garden', {
      loop: { pattern: ['plant'], repeat: 8, useLoop: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g1-p13-m3',
    galaxyId: 1,
    planetId: 13,
    missionId: 3,
    title: 'L alarme infinie',
    type: 'loop-builder',
    instructions: [
      'Programme la boucle TANT QUE.',
      'Sonne uniquement quand le voleur est present.',
    ],
    initialState: { whileLoop: { condition: '', action: '', stopCondition: '' } },
    validationRules: [
      {
        id: 'alarm-while',
        type: 'while-loop',
        description: 'Verifier la boucle while',
        whileLoop: {
          expectedCondition: 'thief_present',
          expectedAction: 'ring_alarm',
          expectedStopCondition: 'thief_absent',
        },
      },
    ],
    hints: makeHints('Condition: voleur present. Action: sonner alarme.', 'loop-alarm', {
      whileLoop: {
        condition: 'thief_present',
        action: 'ring_alarm',
        stopCondition: 'thief_absent',
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 170,
  },
  {
    id: 'g1-p13-m4',
    galaxyId: 1,
    planetId: 13,
    missionId: 4,
    title: 'Ma machine a patterns',
    type: 'free-form',
    instructions: ['Cree un motif geometrique.', 'Repete le motif avec une boucle.'],
    initialState: { loop: { pattern: [], repeat: 1 } },
    validationRules: [
      {
        id: 'pattern-project',
        type: 'custom',
        description: 'Verifier la repetition du motif',
        customValidator: patternProjectCustomRule,
      },
    ],
    hints: makeHints('Choisis 1 a 3 formes puis repete-les.', 'loop-pattern', {
      loop: { pattern: ['square', 'circle'], repeat: 4 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
  {
    id: 'g1-p14-m1',
    galaxyId: 1,
    planetId: 14,
    missionId: 1,
    title: 'Le score de PotoBot',
    type: 'variable-manager',
    instructions: ['Programme la variable Score.', 'Chaque fruit ajoute 1 point.'],
    initialState: { variables: { scoreIncrement: 0, collectedFruits: 0, finalScore: 0 } },
    validationRules: [
      {
        id: 'score-variable',
        type: 'custom',
        description: 'Verifier increment score',
        customValidator: scoreMissionCustomRule,
      },
    ],
    hints: makeHints('Regle attendue: Score = Score + 1.', 'variable-score', {
      variables: { scoreIncrement: 1, collectedFruits: 4, finalScore: 4 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 150,
  },
  {
    id: 'g1-p14-m2',
    galaxyId: 1,
    planetId: 14,
    missionId: 2,
    title: 'La reserve d energie',
    type: 'variable-manager',
    instructions: ['Definis les regles d energie.', 'Energie <= 0 doit declencher game over.'],
    initialState: {
      variables: {
        runDelta: 0,
        eatDelta: 0,
        sleepDelta: 0,
        energyStart: 10,
        events: [],
        finalEnergy: 10,
        gameOver: false,
      },
    },
    validationRules: [
      {
        id: 'energy-variable',
        type: 'custom',
        description: "Verifier les regles d'energie",
        customValidator: energyMissionCustomRule,
      },
    ],
    hints: makeHints('Courir retire 2, manger ajoute 5, dormir ajoute 10.', 'variable-energy', {
      variables: {
        runDelta: -2,
        eatDelta: 5,
        sleepDelta: 10,
        energyStart: 5,
        events: ['run', 'run', 'eat'],
        finalEnergy: 6,
        gameOver: false,
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g1-p14-m3',
    galaxyId: 1,
    planetId: 14,
    missionId: 3,
    title: 'Le mot de passe secret',
    type: 'variable-manager',
    instructions: ['Compare Entree et MotDePasse.', 'Si egal -> ouvrir sinon bloquer.'],
    initialState: { variables: { password: '', input: '', onMatch: '', onMismatch: '' } },
    validationRules: [
      {
        id: 'password-variable',
        type: 'custom',
        description: 'Verifier la logique de mot de passe',
        customValidator: passwordMissionCustomRule,
      },
    ],
    hints: makeHints(
      'Le resultat depend de la comparaison Entree == MotDePasse.',
      'variable-password',
      { variables: { password: '1234', input: '1234', onMatch: 'open', onMismatch: 'block' } },
    ),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 160,
  },
  {
    id: 'g1-p14-m4',
    galaxyId: 1,
    planetId: 14,
    missionId: 4,
    title: 'Mon mini-jeu de score',
    type: 'free-form',
    instructions: ['Ajoute une variable score, une boucle de jeu et une condition de fin.'],
    initialState: { variables: { scoreVariable: '', loopType: '', endCondition: '' } },
    validationRules: [
      {
        id: 'mini-game-project',
        type: 'custom',
        description: 'Verifier la structure du mini-jeu',
        customValidator: miniGameCustomRule,
      },
    ],
    hints: makeHints(
      'Il te faut 3 elements: score, boucle, condition de fin.',
      'variable-project',
      { variables: { scoreVariable: 'score', loopType: 'while', endCondition: 'score >= 10' } },
    ),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
];

const missionMap = new Map<string, MissionDefinition>(
  [...galaxy1MissionDefinitions, ...galaxy2MissionDefinitions, ...galaxy3MissionDefinitions].map(
    (definition) => [
      missionKey(definition.galaxyId, definition.planetId, definition.missionId),
      definition,
    ],
  ),
);

export function getMissionDefinition(
  galaxyId: number,
  planetId: number,
  missionId: number,
): MissionDefinition | null {
  return missionMap.get(missionKey(galaxyId, planetId, missionId)) ?? null;
}

export function getSerializableMissionDefinition(
  definition: MissionDefinition,
): SerializableMissionDefinition {
  return {
    id: definition.id,
    galaxyId: definition.galaxyId,
    planetId: definition.planetId,
    missionId: definition.missionId,
    title: definition.title,
    type: definition.type,
    instructions: [...definition.instructions],
    initialState: JSON.parse(JSON.stringify(definition.initialState)) as MissionSolution,
    validationRules: definition.validationRules.map((rule) => {
      const { customValidator, ...serializableRule } = rule;
      void customValidator;
      return serializableRule;
    }),
    hints: definition.hints.map((hint) => ({ ...hint })),
    maxScore: definition.maxScore,
    starThresholds: [...definition.starThresholds] as [number, number, number],
    estimatedDurationSec: definition.estimatedDurationSec,
  };
}

export function getMissionDefinitionByIds(
  galaxyId: number,
  planetId: number,
  missionId: number,
): SerializableMissionDefinition | null {
  const definition = getMissionDefinition(galaxyId, planetId, missionId);
  return definition ? getSerializableMissionDefinition(definition) : null;
}
