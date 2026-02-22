import type { MissionDefinition, MissionSolution, ValidationRuleResult } from '../types';

function asObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function getMlPayload(solution: MissionSolution): Record<string, unknown> {
  return asObject(solution.ml);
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

function numberRecord(value: unknown): Record<string, number> {
  const source = asObject(value);
  return Object.entries(source).reduce<Record<string, number>>((accumulator, [key, entry]) => {
    if (typeof entry === 'number' && Number.isFinite(entry)) {
      accumulator[key] = entry;
    }
    return accumulator;
  }, {});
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
    { level: 3, kind: 'solution', message: 'Voici un exemple de strategie.', solutionPreview },
  ];
}

function fruitsSortingRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const sortedCount = numberField(ml, 'sortedCount');
  const correctlySortedCount = numberField(ml, 'correctlySortedCount');
  const categoryCounts = numberRecord(ml.categoryCounts);
  const activeCategories = Object.values(categoryCounts).filter((value) => value > 0).length;

  if (sortedCount < 15) {
    return {
      passed: false,
      message: 'Trie au moins 15 images pour entrainer PotoBot.',
    };
  }

  if (activeCategories < 3) {
    return {
      passed: false,
      message: 'Utilise les 3 categories: fruit mur, fruit pourri, caillou.',
    };
  }

  const quality = sortedCount > 0 ? correctlySortedCount / sortedCount : 0;
  if (quality < 0.6) {
    return {
      passed: false,
      message: 'Le tri est trop imprecis. Recommence pour aider PotoBot.',
      details: { quality },
    };
  }

  const scorePenalty = quality < 0.85 ? Math.round((0.85 - quality) * 60) : 0;
  return {
    passed: true,
    message:
      quality >= 0.85
        ? 'Super tri ! PotoBot ramasse correctement.'
        : 'Tri valide, mais perfectible.',
    details: { quality },
    scorePenalty: scorePenalty > 0 ? scorePenalty : undefined,
  };
}

function falseFriendsRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const trapIdsFound = stringArray(ml.trapIdsFound);
  const accuracyBefore = numberField(ml, 'accuracyBefore');
  const accuracyAfter = numberField(ml, 'accuracyAfter');

  return {
    passed: trapIdsFound.length >= 3 && accuracyAfter > accuracyBefore,
    message:
      trapIdsFound.length >= 3 && accuracyAfter > accuracyBefore
        ? 'Les pieges sont identifies et la precision augmente.'
        : 'Identifie plus de pieges et verifie que la precision progresse.',
  };
}

function libraryRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const customCategories = stringArray(ml.customCategories);
  const placedCount = numberField(ml, 'placedCount');
  const trained = booleanField(ml, 'trained');

  const categoryRangeOk = customCategories.length >= 2 && customCategories.length <= 5;
  return {
    passed: categoryRangeOk && placedCount >= 30 && trained,
    message:
      categoryRangeOk && placedCount >= 30 && trained
        ? 'Bibliotheque classee, categories valides et modele entraine.'
        : 'Cree 2 a 5 categories, classe 30 images et lance l entrainement.',
  };
}

function animalProjectRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const categoryCounts = numberRecord(ml.categoryCounts);
  const validCategories = Object.values(categoryCounts).filter((count) => count >= 10).length;
  const notes = stringField(ml, 'labNotes').trim();

  return {
    passed: validCategories >= 3 && notes.length > 0,
    message:
      validCategories >= 3 && notes.length > 0
        ? 'Projet animaux valide: 3 categories et carnet de labo rempli.'
        : 'Il faut 3 categories avec 10 exemples min et des observations dans le carnet.',
  };
}

function commonPointRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const answers = stringArray(ml.answers);
  const expected = ['couleur', 'forme', 'categorie', 'abstrait', 'combine'];

  const passed = expected.every((value, index) => answers[index] === value);
  return {
    passed,
    message: passed
      ? 'Les 5 points communs sont corrects.'
      : 'Revois les points communs des 5 series.',
  };
}

function detectorRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const trainChat = numberField(ml, 'trainChat');
  const trainNotChat = numberField(ml, 'trainNotChat');
  const testTotal = numberField(ml, 'testTotal');
  const testCorrect = numberField(ml, 'testCorrect');

  const hasTraining = trainChat >= 10 && trainNotChat >= 10;
  const hasTesting = testTotal >= 10 && testCorrect >= 0 && testCorrect <= testTotal;

  return {
    passed: hasTraining && hasTesting,
    message:
      hasTraining && hasTesting
        ? `Detecteur valide: ${testCorrect}/${testTotal} bonnes predictions.`
        : 'Fournis 20 exemples (10/10) puis teste sur 10 images.',
  };
}

function falsePositivesRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const falsePositives = numberField(ml, 'falsePositives');
  const falseNegatives = numberField(ml, 'falseNegatives');
  const targetedExamplesAdded = numberField(ml, 'targetedExamplesAdded');
  const accuracyBefore = numberField(ml, 'accuracyBefore');
  const accuracyAfter = numberField(ml, 'accuracyAfter');

  const identifiedErrors = falsePositives + falseNegatives > 0;
  const improved = accuracyAfter > accuracyBefore;

  return {
    passed: identifiedErrors && targetedExamplesAdded >= 5 && improved,
    message:
      identifiedErrors && targetedExamplesAdded >= 5 && improved
        ? 'Les erreurs sont corrigees et la precision augmente.'
        : 'Identifie les erreurs, ajoute 5 exemples cibles puis reteste.',
  };
}

function superheroRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const binaryLabels = stringArray(ml.binaryLabels);
  const counts = numberRecord(ml.examplesPerLabel);

  const hasBinaryLabels =
    binaryLabels.length === 2 &&
    binaryLabels.includes('superhero') &&
    binaryLabels.includes('not_superhero');
  const enoughSamples = (counts.superhero ?? 0) >= 10 && (counts.not_superhero ?? 0) >= 10;

  return {
    passed: hasBinaryLabels && enoughSamples,
    message:
      hasBinaryLabels && enoughSamples
        ? 'Detecteur de super-heros pret pour la classe.'
        : 'Configure un classifieur binaire et ajoute 10 exemples par classe.',
  };
}

function fewVsManyRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const robotAExamples = numberField(ml, 'robotAExamples');
  const robotBExamples = numberField(ml, 'robotBExamples');
  const robotAScore = numberField(ml, 'robotAScore');
  const robotBScore = numberField(ml, 'robotBScore');

  return {
    passed: robotAExamples === 5 && robotBExamples === 50 && robotBScore > robotAScore,
    message:
      robotAExamples === 5 && robotBExamples === 50 && robotBScore > robotAScore
        ? 'Comparaison valide: plus d exemples = meilleur resultat.'
        : 'Configure Robot A a 5 exemples et Robot B a 50, puis compare les scores.',
  };
}

function confusionTrainingRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const diversityBefore = numberField(ml, 'diversityBefore');
  const diversityAfter = numberField(ml, 'diversityAfter');
  const accuracyBefore = numberField(ml, 'accuracyBefore');
  const accuracyAfter = numberField(ml, 'accuracyAfter');

  return {
    passed: diversityAfter > diversityBefore && accuracyAfter > accuracyBefore,
    message:
      diversityAfter > diversityBefore && accuracyAfter > accuracyBefore
        ? 'Le modele generalise mieux apres diversification.'
        : 'Diversifie les donnees pour sortir du mode "appris par coeur".',
  };
}

function examRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const trainCount = numberField(ml, 'trainCount');
  const testCount = numberField(ml, 'testCount');
  const testAccuracy = numberField(ml, 'testAccuracy');
  const usedSeparateSets = booleanField(ml, 'usedSeparateSets');

  const validCounts = trainCount === 20 && testCount === 10;
  const validAccuracy = testAccuracy >= 0 && testAccuracy <= 1;

  return {
    passed: validCounts && validAccuracy && usedSeparateSets,
    message:
      validCounts && validAccuracy && usedSeparateSets
        ? 'Separation cours/examen validee.'
        : 'Separe 20 images de cours et 10 images d examen avec testAccuracy entre 0 et 1.',
  };
}

function bestModelRule(solution: MissionSolution): ValidationRuleResult {
  const ml = getMlPayload(solution);
  const experimentsRaw = Array.isArray(ml.experiments) ? ml.experiments : [];
  const experiments = experimentsRaw
    .map((entry) => asObject(entry))
    .map((entry) => numberField(entry, 'accuracy', -1))
    .filter((value) => value >= 0 && value <= 1);
  const graphPoints = Array.isArray(ml.graphPoints) ? ml.graphPoints.length : 0;

  const progression =
    experiments.length >= 2 && experiments[experiments.length - 1]! > experiments[0]!;
  const hasMinimumTrials = experiments.length >= 3;
  const graphReady = graphPoints >= experiments.length;

  return {
    passed: hasMinimumTrials && progression && graphReady,
    message:
      hasMinimumTrials && progression && graphReady
        ? 'Carnet valide: 3 essais et progression visible.'
        : 'Effectue au moins 3 essais, fais progresser la precision et genere le graphe.',
  };
}

export const galaxy2MissionDefinitions: MissionDefinition[] = [
  {
    id: 'g2-p21-m1',
    galaxyId: 2,
    planetId: 21,
    missionId: 1,
    title: 'Le tri des fruits',
    type: 'ml-lab',
    instructions: [
      'Trie 15 images en fruit mur, fruit pourri ou caillou.',
      'Observe comment la qualite du tri influence PotoBot.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'fruits-sorting',
        type: 'custom',
        description: 'Qualite du tri de donnees',
        customValidator: fruitsSortingRule,
      },
    ],
    hints: makeHints('Commence par les images les plus evidentes.', 'ml-fruits-grid', {
      ml: { sortedCount: 15, correctlySortedCount: 14 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 220,
  },
  {
    id: 'g2-p21-m2',
    galaxyId: 2,
    planetId: 21,
    missionId: 2,
    title: 'Les faux amis',
    type: 'ml-lab',
    instructions: [
      'Repere les images pieges qui trompent le modele.',
      'Compare la precision avant/apres nettoyage.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'false-friends',
        type: 'custom',
        description: 'Detection des images ambigues',
        customValidator: falseFriendsRule,
      },
    ],
    hints: makeHints('Les images floues et trompeuses sont souvent des pieges.', 'ml-traps', {
      ml: { trapIdsFound: ['trap-1', 'trap-2', 'trap-3'], accuracyBefore: 0.5, accuracyAfter: 0.8 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 200,
  },
  {
    id: 'g2-p21-m3',
    galaxyId: 2,
    planetId: 21,
    missionId: 3,
    title: 'La bibliotheque de PotoBot',
    type: 'ml-lab',
    instructions: [
      'Cree entre 2 et 5 categories personalisees.',
      'Classe 30 images puis entraine le modele.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'library-categories',
        type: 'custom',
        description: 'Validation des categories creees',
        customValidator: libraryRule,
      },
    ],
    hints: makeHints('Nomme clairement tes categories avant de classer.', 'ml-library', {
      ml: { customCategories: ['animaux', 'objets', 'plantes'], placedCount: 30, trained: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 260,
  },
  {
    id: 'g2-p21-m4',
    galaxyId: 2,
    planetId: 21,
    missionId: 4,
    title: 'Mon classificateur d animaux',
    type: 'ml-lab',
    instructions: [
      'Construit un modele avec au moins 3 categories d animaux.',
      'Fournis au moins 10 exemples par categorie et note tes observations.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'animals-project',
        type: 'custom',
        description: 'Validation projet animaux',
        customValidator: animalProjectRule,
      },
    ],
    hints: makeHints('Plus tes exemples sont varies, meilleur sera le modele.', 'ml-animals', {
      ml: {
        categoryCounts: { chat: 12, chien: 11, oiseau: 10 },
        labNotes: 'Les images de profil sont plus difficiles.',
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 320,
  },
  {
    id: 'g2-p22-m1',
    galaxyId: 2,
    planetId: 22,
    missionId: 1,
    title: 'Qu ont-ils en commun ?',
    type: 'ml-lab',
    instructions: [
      'Trouve le point commun de 5 series d images.',
      'Relie chaque serie a son concept.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'common-point',
        type: 'custom',
        description: 'Validation des 5 series',
        customValidator: commonPointRule,
      },
    ],
    hints: makeHints('Observe d abord la couleur, puis la forme et la categorie.', 'ml-common', {
      ml: { answers: ['couleur', 'forme', 'categorie', 'abstrait', 'combine'] },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 190,
  },
  {
    id: 'g2-p22-m2',
    galaxyId: 2,
    planetId: 22,
    missionId: 2,
    title: 'Le robot detecteur',
    type: 'ml-lab',
    instructions: [
      'Entraine PotoBot a detecter chat / non-chat.',
      'Teste ensuite sur 10 images inedites.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'robot-detector',
        type: 'custom',
        description: 'Validation entrainement/test detecteur',
        customValidator: detectorRule,
      },
    ],
    hints: makeHints('Il faut 10 exemples chats et 10 non-chats.', 'ml-detector', {
      ml: { trainChat: 10, trainNotChat: 10, testTotal: 10, testCorrect: 8 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 230,
  },
  {
    id: 'g2-p22-m3',
    galaxyId: 2,
    planetId: 22,
    missionId: 3,
    title: 'Les faux positifs',
    type: 'ml-lab',
    instructions: [
      'Repere faux positifs et faux negatifs.',
      'Ajoute 5 exemples cibles puis compare la precision.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'false-positives',
        type: 'custom',
        description: 'Validation correction des erreurs',
        customValidator: falsePositivesRule,
      },
    ],
    hints: makeHints('Cherche les erreurs repetitives pour corriger le modele.', 'ml-errors', {
      ml: {
        falsePositives: 2,
        falseNegatives: 1,
        targetedExamplesAdded: 5,
        accuracyBefore: 0.6,
        accuracyAfter: 0.82,
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 240,
  },
  {
    id: 'g2-p22-m4',
    galaxyId: 2,
    planetId: 22,
    missionId: 4,
    title: 'Mon detecteur de superhero',
    type: 'ml-lab',
    instructions: [
      'Construit un classifieur binaire superhero / pas superhero.',
      'Assure au moins 10 exemples par classe.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'superhero-project',
        type: 'custom',
        description: 'Validation projet detecteur binaire',
        customValidator: superheroRule,
      },
    ],
    hints: makeHints('Le mode binaire exige exactement 2 classes.', 'ml-superhero', {
      ml: {
        binaryLabels: ['superhero', 'not_superhero'],
        examplesPerLabel: { superhero: 10, not_superhero: 10 },
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 320,
  },
  {
    id: 'g2-p23-m1',
    galaxyId: 2,
    planetId: 23,
    missionId: 1,
    title: 'Trop peu vs trop d exemples',
    type: 'ml-lab',
    instructions: [
      'Compare Robot A (5 exemples) et Robot B (50 exemples).',
      'Observe la difference de precision.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'few-vs-many',
        type: 'custom',
        description: 'Validation comparaison volume de donnees',
        customValidator: fewVsManyRule,
      },
    ],
    hints: makeHints('Configure explicitement 5 vs 50 exemples.', 'ml-few-many', {
      ml: { robotAExamples: 5, robotBExamples: 50, robotAScore: 0.4, robotBScore: 0.85 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 180,
  },
  {
    id: 'g2-p23-m2',
    galaxyId: 2,
    planetId: 23,
    missionId: 2,
    title: 'Le robot confus',
    type: 'ml-lab',
    instructions: [
      'Observe un overfitting avec donnees peu variees.',
      'Diversifie les exemples puis mesure l amelioration.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'confusion-training',
        type: 'custom',
        description: 'Validation diversification des donnees',
        customValidator: confusionTrainingRule,
      },
    ],
    hints: makeHints('Melange les couleurs, angles et tailles des exemples.', 'ml-confused', {
      ml: { diversityBefore: 0.2, diversityAfter: 0.7, accuracyBefore: 0.45, accuracyAfter: 0.78 },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 230,
  },
  {
    id: 'g2-p23-m3',
    galaxyId: 2,
    planetId: 23,
    missionId: 3,
    title: 'Le test d examen',
    type: 'ml-lab',
    instructions: [
      'Separe 20 images de cours et 10 images d examen.',
      'Teste uniquement sur les images examen.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'exam-test',
        type: 'custom',
        description: 'Validation separation train/test',
        customValidator: examRule,
      },
    ],
    hints: makeHints('Ne reutilise jamais les images de cours dans l examen.', 'ml-exam', {
      ml: { trainCount: 20, testCount: 10, testAccuracy: 0.8, usedSeparateSets: true },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 200,
  },
  {
    id: 'g2-p23-m4',
    galaxyId: 2,
    planetId: 23,
    missionId: 4,
    title: 'Mon meilleur modele',
    type: 'ml-lab',
    instructions: [
      'Realise au moins 3 essais d entrainement.',
      'Documente l evolution de la precision avec un graphe.',
    ],
    initialState: { ml: {} },
    validationRules: [
      {
        id: 'best-model-project',
        type: 'custom',
        description: 'Validation iteration et graphe',
        customValidator: bestModelRule,
      },
    ],
    hints: makeHints('Chaque essai doit modifier les donnees ou le protocole.', 'ml-best-model', {
      ml: {
        experiments: [{ accuracy: 0.5 }, { accuracy: 0.68 }, { accuracy: 0.82 }],
        graphPoints: [0.5, 0.68, 0.82],
      },
    }),
    maxScore: 100,
    starThresholds: [1, 50, 80],
    estimatedDurationSec: 300,
  },
];
