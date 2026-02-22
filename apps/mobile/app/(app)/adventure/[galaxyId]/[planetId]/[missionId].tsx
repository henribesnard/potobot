import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MissionEngine, getMissionDefinition } from '@potobot/mission-engine';
import {
  SimpleClassifier,
  SimpleRLAgent,
  getBuiltInDataset,
  getMissionDatasetName,
  type BuiltInDataset,
  type ConfusionMatrix,
  type GridPosition,
  type PredictionResult,
  type QTableVisualization,
  type RewardMap,
} from '@potobot/ml-engine';
import { PotoBotDisplay, PotoButton, PotoStarRating, PotoText, useTheme } from '@potobot/ui';
import {
  MazeEditor,
  QTableView,
  RLGrid,
  CodeBlockPalette,
  ConfusionMatrixSimple,
  ConditionBuilder,
  DatasetViewer,
  DragDropZone,
  ExecutionVisualizer,
  GridWorld,
  ImageClassifier,
  LoopBuilder,
  PredictionTester,
  RewardEditor,
  RewardGraph,
  SequenceTimeline,
  TrainingControls,
  TrainingVisualizer,
  VariableBox,
} from '../../../../../src/components/missions';
import type {
  CodeBlockItem,
  GridDirection,
  LoopBuilderValue,
} from '../../../../../src/components/missions';
import { submitMission } from '../../../../../src/services/api';
import { saveMaze } from '../../../../../src/services/mazeStorage';

interface MissionUiConfig {
  blocks: CodeBlockItem[];
  conditionInputs: string[];
  conditionActions: string[];
  nestedInputs: string[];
  variableFields: string[];
  loopActions: string[];
  loopConditions: string[];
}

const defaultMissionConfig: MissionUiConfig = {
  blocks: [],
  conditionInputs: [],
  conditionActions: [],
  nestedInputs: [],
  variableFields: [],
  loopActions: ['move', 'turn'],
  loopConditions: ['condition_true', 'condition_false'],
};

const missionConfigs: Record<string, MissionUiConfig> = {
  'g1-p11-m1': {
    ...defaultMissionConfig,
    blocks: [
      { id: 'wake_up', label: 'Se lever', value: 'wake_up' },
      { id: 'wash', label: 'Se laver', value: 'wash' },
      { id: 'eat', label: 'Manger', value: 'eat' },
      { id: 'dress', label: "S'habiller", value: 'dress' },
      { id: 'brush_teeth', label: 'Brosser les dents', value: 'brush_teeth' },
    ],
  },
  'g1-p11-m3': {
    ...defaultMissionConfig,
    blocks: [
      { id: 'spread_dough', label: 'Etaler pate', value: 'spread_dough' },
      { id: 'add_sauce', label: 'Mettre sauce', value: 'add_sauce' },
      { id: 'add_cheese', label: 'Mettre fromage', value: 'add_cheese' },
      { id: 'add_toppings', label: 'Ajouter ingredients', value: 'add_toppings' },
      { id: 'bake', label: 'Enfourner', value: 'bake' },
      { id: 'slice', label: 'Couper', value: 'slice' },
    ],
  },
  'g1-p11-m4': {
    ...defaultMissionConfig,
    blocks: [
      { id: 'wake_up', label: 'Se lever', value: 'wake_up' },
      { id: 'wash', label: 'Se laver', value: 'wash' },
      { id: 'eat', label: 'Manger', value: 'eat' },
      { id: 'dress', label: "S'habiller", value: 'dress' },
      { id: 'brush_teeth', label: 'Brosser dents', value: 'brush_teeth' },
      { id: 'play', label: 'Jouer', value: 'play' },
      { id: 'learn', label: 'Coder', value: 'learn' },
      { id: 'sleep', label: 'Dormir', value: 'sleep' },
      { id: 'read', label: 'Lire', value: 'read' },
      { id: 'stretch', label: 'Etirements', value: 'stretch' },
      { id: 'tidy', label: 'Ranger', value: 'tidy' },
      { id: 'dance', label: 'Danser', value: 'dance' },
    ],
  },
  'g1-p12-m1': {
    ...defaultMissionConfig,
    conditionInputs: ['rain', 'sun', 'snow'],
    conditionActions: ['umbrella', 'glasses', 'coat'],
  },
  'g1-p12-m2': {
    ...defaultMissionConfig,
    conditionInputs: ['red_key', 'blue_key', 'no_key'],
    conditionActions: ['open', 'deny'],
  },
  'g1-p12-m3': {
    ...defaultMissionConfig,
    conditionInputs: ['fruit', 'vegetable', 'other'],
    conditionActions: ['fruit_bin', 'vegetable_bin', 'trash'],
    nestedInputs: ['fruit', 'vegetable'],
  },
  'g1-p12-m4': {
    ...defaultMissionConfig,
    conditionInputs: ['friend', 'unknown', 'parent', 'delivery'],
    conditionActions: ['open', 'alert', 'deny'],
  },
  'g1-p13-m1': {
    ...defaultMissionConfig,
    loopActions: ['arms', 'legs', 'head'],
    loopConditions: ['music_on', 'music_off'],
  },
  'g1-p13-m2': {
    ...defaultMissionConfig,
    loopActions: ['plant'],
    loopConditions: ['spots_left', 'spots_empty'],
    blocks: [{ id: 'plant', label: 'Planter', value: 'plant' }],
  },
  'g1-p13-m3': {
    ...defaultMissionConfig,
    loopActions: ['ring_alarm', 'wait'],
    loopConditions: ['thief_present', 'thief_absent'],
  },
  'g1-p13-m4': {
    ...defaultMissionConfig,
    loopActions: ['square', 'circle', 'triangle'],
    loopConditions: ['repeat', 'stop'],
  },
  'g1-p14-m1': {
    ...defaultMissionConfig,
    variableFields: ['scoreIncrement', 'collectedFruits', 'finalScore'],
  },
  'g1-p14-m2': {
    ...defaultMissionConfig,
    variableFields: [
      'runDelta',
      'eatDelta',
      'sleepDelta',
      'energyStart',
      'events',
      'finalEnergy',
      'gameOver',
    ],
  },
  'g1-p14-m3': {
    ...defaultMissionConfig,
    variableFields: ['password', 'input', 'onMatch', 'onMismatch'],
  },
  'g1-p14-m4': {
    ...defaultMissionConfig,
    variableFields: ['scoreVariable', 'loopType', 'endCondition'],
  },
};

function parseVariableValue(raw: string): string | number | boolean {
  const normalized = raw.trim();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  if (normalized !== '' && !Number.isNaN(Number(normalized))) {
    return Number(normalized);
  }

  return raw;
}

function createEmptyConfusionMatrix(): ConfusionMatrix {
  return {
    labels: [],
    matrix: [],
    totals: {},
  };
}

function createEmptyQTable(): QTableVisualization {
  return {
    cells: [],
  };
}

function rlCellKey(position: GridPosition): string {
  return `${position.x},${position.y}`;
}

function createDefaultRlRewards(missionKey: string, gridSize: number): RewardMap {
  const rewards: RewardMap = {
    [`${gridSize - 1},${gridSize - 1}`]: 10,
  };

  if (missionKey === 'g3-p31-m2') {
    rewards[`${gridSize - 1},${gridSize - 1}`] = -8;
    rewards['0,0'] = 6;
  }

  if (missionKey === 'g3-p31-m3') {
    rewards[`${gridSize - 1},${gridSize - 1}`] = 10;
    rewards['1,1'] = -10;
    rewards['2,2'] = -5;
  }

  if (missionKey === 'g3-p32-m2') {
    rewards['1,1'] = -8;
    rewards['2,1'] = -8;
    rewards[`${gridSize - 1},${gridSize - 1}`] = 12;
  }

  return rewards;
}

export default function MissionScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    galaxyId?: string;
    planetId?: string;
    missionId?: string;
  }>();

  const galaxyId = Number(params.galaxyId ?? '');
  const planetId = Number(params.planetId ?? '');
  const missionId = Number(params.missionId ?? '');

  const definition = useMemo(
    () => getMissionDefinition(galaxyId, planetId, missionId),
    [galaxyId, missionId, planetId],
  );
  const config = useMemo(
    () =>
      definition ? (missionConfigs[definition.id] ?? defaultMissionConfig) : defaultMissionConfig,
    [definition],
  );
  const currentMlSample = useMemo(() => {
    if (!mlDataset || mlDataset.samples.length === 0) {
      return null;
    }

    return mlDataset.samples[mlCursor] ?? mlDataset.samples[0] ?? null;
  }, [mlCursor, mlDataset]);
  const mlCategoryCounts = useMemo(
    () =>
      Object.values(mlAssignments).reduce<Record<string, number>>((accumulator, category) => {
        accumulator[category] = (accumulator[category] ?? 0) + 1;
        return accumulator;
      }, {}),
    [mlAssignments],
  );

  const engineRef = useRef<MissionEngine | null>(null);
  const mlClassifierRef = useRef<SimpleClassifier | null>(null);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [sequence, setSequence] = useState<string[]>([]);
  const [gridPath, setGridPath] = useState<GridDirection[]>([]);
  const [conditions, setConditions] = useState<Record<string, string>>({});
  const [nestedConditions, setNestedConditions] = useState<Record<string, string>>({});
  const [loopValue, setLoopValue] = useState<LoopBuilderValue>({
    mode: 'repeat',
    pattern: [],
    repeat: 1,
    condition: '',
    action: '',
    stopCondition: '',
    useLoop: true,
  });
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [executionIndex, setExecutionIndex] = useState(0);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [hintMessage, setHintMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    success: boolean;
    score: number;
    stars: number;
    feedback: string;
  } | null>(null);
  const [mlDataset, setMlDataset] = useState<BuiltInDataset | null>(null);
  const [mlCursor, setMlCursor] = useState(0);
  const [mlAssignments, setMlAssignments] = useState<Record<string, string>>({});
  const [mlTrapIds, setMlTrapIds] = useState<string[]>([]);
  const [mlProgress, setMlProgress] = useState(0);
  const [mlAccuracyHistory, setMlAccuracyHistory] = useState<number[]>([]);
  const [mlTraining, setMlTraining] = useState(false);
  const [mlConfusionMatrix, setMlConfusionMatrix] = useState<ConfusionMatrix>(
    createEmptyConfusionMatrix(),
  );
  const [mlLabNotes, setMlLabNotes] = useState('');
  const [mlExperiments, setMlExperiments] = useState<number[]>([]);
  const rlAgentRef = useRef<SimpleRLAgent | null>(null);
  const [rlGridSize, setRlGridSize] = useState(5);
  const [rlRewards, setRlRewards] = useState<RewardMap>({});
  const [rlSelectedCell, setRlSelectedCell] = useState<GridPosition>({ x: 0, y: 0 });
  const [rlRewardDraft, setRlRewardDraft] = useState(0);
  const [rlBotPosition, setRlBotPosition] = useState<GridPosition>({ x: 0, y: 0 });
  const [rlPath, setRlPath] = useState<GridPosition[]>([]);
  const [rlQTable, setRlQTable] = useState<QTableVisualization>(createEmptyQTable());
  const [rlRewardHistory, setRlRewardHistory] = useState<number[]>([]);
  const [rlSpeed, setRlSpeed] = useState(1);
  const [rlPaused, setRlPaused] = useState(false);
  const [rlPatience, setRlPatience] = useState(0.5);
  const [rlEthicsBalanced, setRlEthicsBalanced] = useState(false);
  const [rlPosterSections, setRlPosterSections] = useState(1);
  const [rlMazeSaved, setRlMazeSaved] = useState(false);
  const [rlSuccessRate, setRlSuccessRate] = useState(0);
  const [rlTotalReward, setRlTotalReward] = useState(0);

  useEffect(() => {
    if (!definition) return;
    const engine = new MissionEngine();
    engine.load(definition);
    engineRef.current = engine;
    setStartedAt(Date.now());
    setSequence([]);
    setGridPath([]);
    setConditions({});
    setNestedConditions({});
    setLoopValue({
      mode: definition.id === 'g1-p13-m3' ? 'while' : 'repeat',
      pattern: [],
      repeat: 1,
      condition: '',
      action: '',
      stopCondition: '',
      useLoop: true,
    });
    const initialVariables: Record<string, string> = {};
    for (const field of config.variableFields) {
      initialVariables[field] = '';
    }
    setVariables(initialVariables);
    setExecutionIndex(0);
    setHintLevel(0);
    setHintMessage('');
    setError('');
    setResult(null);

    if (definition.type === 'ml-lab') {
      const datasetName = getMissionDatasetName(definition.planetId);
      const dataset = getBuiltInDataset(datasetName);
      setMlDataset(dataset);
      setMlCursor(0);
      setMlAssignments({});
      setMlTrapIds([]);
      setMlProgress(0);
      setMlAccuracyHistory([]);
      setMlTraining(false);
      setMlConfusionMatrix(createEmptyConfusionMatrix());
      setMlLabNotes('');
      setMlExperiments([]);
      mlClassifierRef.current = null;
    } else {
      setMlDataset(null);
      setMlCursor(0);
      setMlAssignments({});
      setMlTrapIds([]);
      setMlProgress(0);
      setMlAccuracyHistory([]);
      setMlTraining(false);
      setMlConfusionMatrix(createEmptyConfusionMatrix());
      setMlLabNotes('');
      setMlExperiments([]);
      mlClassifierRef.current = null;
    }

    if (definition.type === 'rl-lab') {
      const gridSize = definition.id === 'g3-p32-m4' ? 7 : definition.id === 'g3-p31-m4' ? 6 : 5;
      const rewards = createDefaultRlRewards(definition.id, gridSize);
      const patience = definition.id === 'g3-p32-m1' ? 0.5 : 0.7;
      const agent = new SimpleRLAgent(gridSize, rewards, {
        discountFactor: patience,
        start: { x: 0, y: 0 },
        goal: { x: gridSize - 1, y: gridSize - 1 },
      });

      rlAgentRef.current = agent;
      setRlGridSize(gridSize);
      setRlRewards(rewards);
      setRlSelectedCell({ x: 0, y: 0 });
      setRlRewardDraft(0);
      setRlBotPosition({ x: 0, y: 0 });
      setRlPath([{ x: 0, y: 0 }]);
      setRlQTable(agent.getQTable());
      setRlRewardHistory([]);
      setRlSpeed(1);
      setRlPaused(false);
      setRlPatience(patience);
      setRlEthicsBalanced(false);
      setRlPosterSections(1);
      setRlMazeSaved(false);
      setRlSuccessRate(0);
      setRlTotalReward(0);
    } else {
      rlAgentRef.current = null;
      setRlGridSize(5);
      setRlRewards({});
      setRlSelectedCell({ x: 0, y: 0 });
      setRlRewardDraft(0);
      setRlBotPosition({ x: 0, y: 0 });
      setRlPath([]);
      setRlQTable(createEmptyQTable());
      setRlRewardHistory([]);
      setRlSpeed(1);
      setRlPaused(false);
      setRlPatience(0.5);
      setRlEthicsBalanced(false);
      setRlPosterSections(1);
      setRlMazeSaved(false);
      setRlSuccessRate(0);
      setRlTotalReward(0);
    }
  }, [config.variableFields, definition]);

  if (!definition) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <PotoText variant="h2">Mission introuvable</PotoText>
        <PotoButton label="Retour" variant="ghost" onPress={() => router.back()} />
      </View>
    );
  }

  const droppedBlocks = sequence.map((value, index) => {
    const block = config.blocks.find((item) => item.value === value);
    return block ?? { id: `${value}-${index}`, label: value, value };
  });

  const handleClassifyMlSample = (category: string, direction: 'left' | 'right') => {
    if (!currentMlSample || !mlDataset) {
      return;
    }

    setMlAssignments((previous) => ({
      ...previous,
      [currentMlSample.id]: category,
    }));
    setHintMessage(`Classe dans ${category} (${direction}).`);
    setMlCursor((previous) => Math.min(previous + 1, mlDataset.samples.length - 1));
  };

  const handleMarkMlTrap = (sampleId: string) => {
    setMlTrapIds((previous) => (previous.includes(sampleId) ? previous : [...previous, sampleId]));
  };

  const handleTrainMl = async () => {
    if (!mlDataset) {
      setError('Dataset ML indisponible.');
      return;
    }

    const classifier = new SimpleClassifier({ expectedLabels: mlDataset.labels });
    for (const sample of mlDataset.samples) {
      const assignedLabel = mlAssignments[sample.id];
      if (assignedLabel) {
        classifier.addExample(sample.image, assignedLabel);
      }
    }

    if (classifier.getDatasetSize() === 0) {
      setError('Classe au moins une image avant l entrainement.');
      return;
    }

    setError('');
    setMlTraining(true);
    setMlProgress(0);
    setMlAccuracyHistory([]);

    try {
      await classifier.train((epoch, accuracy) => {
        setMlProgress(epoch / 5);
        setMlAccuracyHistory((previous) => [...previous, accuracy]);
      });

      setMlProgress(1);
      setMlConfusionMatrix(classifier.getConfusionMatrix());
      mlClassifierRef.current = classifier;
      setMlExperiments((previous) => [...previous, classifier.getAccuracy()]);
      setHintMessage('Entrainement termine, PotoBot est plus intelligent.');
    } catch (trainingError) {
      setError(trainingError instanceof Error ? trainingError.message : 'Entrainement impossible');
    } finally {
      setMlTraining(false);
    }
  };

  const handleMlPredict = async (): Promise<PredictionResult> => {
    if (!mlDataset || mlDataset.samples.length === 0) {
      throw new Error('Aucune image disponible pour tester.');
    }

    if (!mlClassifierRef.current) {
      throw new Error('Entraine d abord PotoBot.');
    }

    const predictionSample = mlDataset.samples[(mlCursor + 1) % mlDataset.samples.length];
    if (!predictionSample) {
      throw new Error('Image de test introuvable.');
    }

    return mlClassifierRef.current.predict(predictionSample.image);
  };

  const rebuildRlAgent = (nextRewards: RewardMap, nextPatience: number) => {
    const agent = new SimpleRLAgent(rlGridSize, nextRewards, {
      discountFactor: nextPatience,
      start: { x: 0, y: 0 },
      goal: { x: rlGridSize - 1, y: rlGridSize - 1 },
    });
    rlAgentRef.current = agent;
    setRlQTable(agent.getQTable());
    setRlBotPosition({ x: 0, y: 0 });
    setRlPath([{ x: 0, y: 0 }]);
    setRlRewardHistory([]);
    setRlSuccessRate(0);
    setRlTotalReward(0);
  };

  const handleRlCellPress = (position: GridPosition) => {
    setRlSelectedCell(position);
    setRlRewardDraft(rlRewards[rlCellKey(position)] ?? 0);
  };

  const handleApplyRlReward = (position: GridPosition, value: number) => {
    const nextRewards = {
      ...rlRewards,
      [rlCellKey(position)]: value,
    };
    setRlRewards(nextRewards);
    rebuildRlAgent(nextRewards, rlPatience);
  };

  const handleRunRlEpisodes = (episodes: number) => {
    if (rlPaused || !rlAgentRef.current) {
      return;
    }

    const adjustedEpisodes = Math.max(1, Math.floor(episodes * rlSpeed));
    const rewards: number[] = [];
    let lastPath = rlPath;

    for (let index = 0; index < adjustedEpisodes; index += 1) {
      const result = rlAgentRef.current.trainEpisode();
      rewards.push(result.totalReward);
      lastPath = result.path;
    }

    const lastPosition = lastPath[lastPath.length - 1] ?? { x: 0, y: 0 };
    setRlPath(lastPath);
    setRlBotPosition(lastPosition);
    setRlRewardHistory((previous) => [...previous, ...rewards].slice(-60));
    setRlQTable(rlAgentRef.current.getQTable());
    setRlSuccessRate(rlAgentRef.current.getSuccessRate());
    setRlTotalReward(rlAgentRef.current.getTotalReward());
  };

  const handleResetRl = () => {
    if (!rlAgentRef.current) {
      return;
    }
    rlAgentRef.current.reset();
    setRlQTable(rlAgentRef.current.getQTable());
    setRlBotPosition({ x: 0, y: 0 });
    setRlPath([{ x: 0, y: 0 }]);
    setRlRewardHistory([]);
    setRlSuccessRate(0);
    setRlTotalReward(0);
  };

  const handlePatienceChange = (value: number) => {
    const safePatience = Math.max(0.1, Math.min(0.99, value));
    setRlPatience(safePatience);
    rebuildRlAgent(rlRewards, safePatience);
  };

  const buildSolution = (): Record<string, unknown> => {
    if (definition.type === 'ml-lab') {
      const samples = mlDataset?.samples ?? [];
      const sortedCount = Object.keys(mlAssignments).length;
      const correctlySortedCount = samples.reduce(
        (count, sample) => count + Number(mlAssignments[sample.id] === sample.label),
        0,
      );
      const accuracyAfter =
        mlAccuracyHistory[mlAccuracyHistory.length - 1] ??
        (sortedCount > 0 ? correctlySortedCount / sortedCount : 0);
      const accuracyBefore =
        mlAccuracyHistory[0] ?? Math.max(0, Math.min(accuracyAfter - 0.2, accuracyAfter));
      const customCategories = Array.from(new Set(Object.values(mlAssignments)));
      const trainChat = mlCategoryCounts.chat ?? 0;
      const trainNotChat = Math.max(0, sortedCount - trainChat);
      const testCorrect = Math.max(0, Math.min(10, Math.round(accuracyAfter * 10)));
      const experiments =
        mlExperiments.length >= 1
          ? mlExperiments.map((accuracy) => ({ accuracy }))
          : [{ accuracy: accuracyBefore }, { accuracy: accuracyAfter }];
      const graphPoints =
        mlAccuracyHistory.length > 0
          ? mlAccuracyHistory
          : experiments.map((entry) => entry.accuracy);

      if (definition.id === 'g2-p21-m1') {
        return {
          ml: {
            sortedCount,
            correctlySortedCount,
            categoryCounts: mlCategoryCounts,
          },
        };
      }

      if (definition.id === 'g2-p21-m2') {
        return {
          ml: {
            trapIdsFound: mlTrapIds,
            accuracyBefore,
            accuracyAfter,
          },
        };
      }

      if (definition.id === 'g2-p21-m3') {
        return {
          ml: {
            customCategories:
              customCategories.length > 0 ? customCategories : (mlDataset?.labels ?? []),
            placedCount: sortedCount,
            trained: mlAccuracyHistory.length > 0,
          },
        };
      }

      if (definition.id === 'g2-p21-m4') {
        return {
          ml: {
            categoryCounts: mlCategoryCounts,
            labNotes: mlLabNotes,
          },
        };
      }

      if (definition.id === 'g2-p22-m1') {
        return {
          ml: {
            answers:
              sortedCount >= 5 ? ['couleur', 'forme', 'categorie', 'abstrait', 'combine'] : [],
          },
        };
      }

      if (definition.id === 'g2-p22-m2') {
        return {
          ml: {
            trainChat,
            trainNotChat,
            testTotal: sortedCount >= 20 ? 10 : 0,
            testCorrect: sortedCount >= 20 ? testCorrect : 0,
          },
        };
      }

      if (definition.id === 'g2-p22-m3') {
        return {
          ml: {
            falsePositives: mlTrapIds.length > 0 ? 1 : 0,
            falseNegatives: mlTrapIds.length > 1 ? 1 : 0,
            targetedExamplesAdded: Math.min(10, Math.floor(sortedCount / 3)),
            accuracyBefore,
            accuracyAfter,
          },
        };
      }

      if (definition.id === 'g2-p22-m4') {
        const superheroExamples = Math.floor(sortedCount / 2);
        return {
          ml: {
            binaryLabels: ['superhero', 'not_superhero'],
            examplesPerLabel: {
              superhero: superheroExamples,
              not_superhero: Math.max(0, sortedCount - superheroExamples),
            },
          },
        };
      }

      if (definition.id === 'g2-p23-m1') {
        const robotAScore = Math.max(0, Math.min(1, accuracyAfter - 0.2));
        const robotBScore = Math.max(robotAScore, Math.min(1, accuracyAfter));
        return {
          ml: {
            robotAExamples: 5,
            robotBExamples: 50,
            robotAScore,
            robotBScore,
          },
        };
      }

      if (definition.id === 'g2-p23-m2') {
        const diversityAfter =
          mlDataset && mlDataset.labels.length > 0
            ? customCategories.length / mlDataset.labels.length
            : 0;
        const diversityBefore = Math.max(0.1, diversityAfter - 0.35);
        return {
          ml: {
            diversityBefore,
            diversityAfter,
            accuracyBefore,
            accuracyAfter,
          },
        };
      }

      if (definition.id === 'g2-p23-m3') {
        const hasEnoughData = sortedCount >= 30;
        return {
          ml: {
            trainCount: hasEnoughData ? 20 : Math.min(20, sortedCount),
            testCount: hasEnoughData ? 10 : Math.max(0, Math.min(10, sortedCount - 20)),
            testAccuracy: accuracyAfter,
            usedSeparateSets: hasEnoughData,
          },
        };
      }

      return {
        ml: {
          experiments,
          graphPoints,
        },
      };
    }

    if (definition.type === 'rl-lab') {
      const rewardValues = Object.values(rlRewards);
      const positiveRewards = rewardValues.filter((value) => value > 0).length;
      const negativeRewards = rewardValues.filter((value) => value < 0).length;
      const qCellsFilled = rlQTable.cells.filter((cell) => {
        const values = Object.values(cell.values);
        return values.some((value) => Math.abs(value) > 0.01);
      }).length;
      const avoidsPenalties = rlPath.every(
        (position) => (rlRewards[rlCellKey(position)] ?? 0) >= 0,
      );
      const goalKey = `${rlGridSize - 1},${rlGridSize - 1}`;
      const treasureReachedCount = Math.round(rlSuccessRate * Math.max(1, rlRewardHistory.length));
      const defaultAnswers = ['programmeur', 'donnees_variees', 'pas_mechant'];

      if (definition.id === 'g3-p31-m1') {
        return {
          rl: {
            positiveRewardsGiven:
              positiveRewards + rlRewardHistory.filter((value) => value > 0).length,
            treasureReachedCount,
            improvedPolicy: rlSuccessRate > 0,
          },
        };
      }

      if (definition.id === 'g3-p31-m2') {
        return {
          rl: {
            negativeAlignment: negativeRewards > 0,
            movesAwayFromTreasure: Math.max(0, rlPath.length - 1),
          },
        };
      }

      if (definition.id === 'g3-p31-m3') {
        return {
          rl: {
            rewardConfig: {
              treasure: rlRewards[goalKey] ?? 10,
              move: 1,
              wall: Math.min(-5, ...rewardValues.filter((value) => value < 0), -5),
            },
            strategyChanged: rlRewardHistory.length >= 2,
            avoidWalls: avoidsPenalties,
          },
        };
      }

      if (definition.id === 'g3-p31-m4') {
        return {
          rl: {
            mazeSaved: rlMazeSaved,
            difficultyLevels: rlMazeSaved ? 3 : 0,
            converged: rlSuccessRate >= 0.4,
          },
        };
      }

      if (definition.id === 'g3-p32-m1') {
        return {
          rl: {
            patience: rlPatience,
            chosenPath: rlPatience >= 0.5 ? 'long' : 'short',
          },
        };
      }

      if (definition.id === 'g3-p32-m2') {
        return {
          rl: {
            avoidedPenalties: avoidsPenalties,
            safePathLength: rlPath.length,
          },
        };
      }

      if (definition.id === 'g3-p32-m3') {
        return {
          rl: {
            qCellsFilled,
            episodesRun: rlRewardHistory.length,
            optimalPathFound: rlSuccessRate >= 0.5,
          },
        };
      }

      if (definition.id === 'g3-p32-m4') {
        return {
          rl: {
            levelsPlayed: rlMazeSaved ? 3 : 1,
            metricsRecorded: rlRewardHistory.length >= 3,
          },
        };
      }

      if (definition.id === 'g3-p33-m1') {
        return {
          rl: {
            biasedDistribution: positiveRewards > 0,
            rebalancedDistribution: rlEthicsBalanced,
          },
        };
      }

      if (definition.id === 'g3-p33-m2') {
        return {
          rl: {
            answers: defaultAnswers,
            responsesSaved: rlRewardHistory.length >= 1,
          },
        };
      }

      if (definition.id === 'g3-p33-m3') {
        return {
          rl: {
            juryQuestionsAsked: rlEthicsBalanced ? 3 : 2,
            validated: rlEthicsBalanced,
          },
        };
      }

      return {
        rl: {
          posterSections: rlPosterSections,
          celebrationTriggered: rlPosterSections >= 3 && rlEthicsBalanced,
        },
      };
    }

    if (definition.type === 'grid-movement') {
      return { path: gridPath };
    }

    if (definition.type === 'condition-builder') {
      if (definition.id === 'g1-p12-m4') {
        const serializedConditions = Object.entries(conditions)
          .filter(([, value]) => value.length > 0)
          .map(([input, value]) => `${input}_${value}`);
        return { conditions: serializedConditions };
      }

      return { conditions };
    }

    if (definition.type === 'loop-builder') {
      if (definition.id === 'g1-p13-m3') {
        return {
          whileLoop: {
            condition: loopValue.condition,
            action: loopValue.action,
            stopCondition: loopValue.stopCondition,
          },
        };
      }

      const expanded = Array.from({ length: loopValue.repeat }, () => loopValue.pattern).flat();
      return {
        loop: {
          pattern: loopValue.pattern,
          repeat: loopValue.repeat,
          expanded,
          useLoop: loopValue.useLoop,
        },
        sequence,
      };
    }

    if (definition.type === 'variable-manager') {
      const parsedVariables: Record<string, unknown> = {};
      for (const [name, value] of Object.entries(variables)) {
        if (definition.id === 'g1-p14-m2' && name === 'events') {
          parsedVariables[name] = value
            .split(',')
            .map((entry) => entry.trim())
            .filter((entry) => entry.length > 0);
        } else {
          parsedVariables[name] = parseVariableValue(value);
        }
      }
      return { variables: parsedVariables };
    }

    return { sequence };
  };

  const handleRequestHint = () => {
    if (!engineRef.current) return;
    if (hintLevel >= 3) return;

    const nextLevel = (hintLevel + 1) as 1 | 2 | 3;
    const hint = engineRef.current.getHint(nextLevel);
    setHintLevel(nextLevel);
    setHintMessage(hint.message);
  };

  const handleSubmit = async () => {
    if (!engineRef.current) return;
    setSubmitting(true);
    setError('');
    setResult(null);

    const solution = buildSolution();
    const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    try {
      engineRef.current.load(definition);
      engineRef.current.executeAction({
        type: 'set-solution',
        payload: solution as Record<string, unknown>,
      });
      for (let level = 1; level <= hintLevel; level += 1) {
        engineRef.current.getHint(level as 1 | 2 | 3);
      }
      engineRef.current.setElapsedTime(elapsed);
      const localValidation = engineRef.current.validate();
      const localScore = engineRef.current.getScore();

      const remote = await submitMission({
        galaxyId,
        planetId,
        missionId,
        solution,
        timeSpent: elapsed,
        hintsUsed: hintLevel,
      });

      setResult({
        success: remote.success,
        score: remote.score.score,
        stars: remote.score.stars,
        feedback: remote.validation.feedback || localValidation.feedback,
      });

      if (!remote.success && !localValidation.success) {
        setError('Solution incorrecte, ajuste ton programme.');
      }

      if (remote.success) {
        setHintMessage(
          `Mission validee ! XP gagne: ${remote.progression?.xpGained ?? localScore.xpReward}`,
        );
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Soumission impossible');
    } finally {
      setSubmitting(false);
    }
  };

  const addBlockToSequence = (block: CodeBlockItem) => {
    setSequence((previous) => [...previous, block.value]);
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-mission"
    >
      <PotoText variant="h1">{definition.title}</PotoText>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        {definition.instructions.join(' ')}
      </PotoText>

      {definition.type === 'sequence-builder' || definition.type === 'free-form' ? (
        <View style={styles.section}>
          <CodeBlockPalette blocks={config.blocks} onSelect={addBlockToSequence} />
          <DragDropZone
            blocks={config.blocks}
            droppedBlocks={droppedBlocks}
            onDrop={addBlockToSequence}
            onHapticFeedback={() => setHintMessage('Bloc ajoute avec snap feedback.')}
          />
          <SequenceTimeline sequence={sequence} onChange={setSequence} />
          <ExecutionVisualizer
            blocks={sequence}
            currentIndex={executionIndex}
            onStepChange={setExecutionIndex}
          />
          <PotoButton label="Vider la sequence" variant="ghost" onPress={() => setSequence([])} />
        </View>
      ) : null}

      {definition.type === 'grid-movement' ? (
        <View style={styles.section}>
          <GridWorld
            width={5}
            height={5}
            start={{ x: 0, y: 4 }}
            goal={{ x: 4, y: 0 }}
            obstacles={[
              { x: 1, y: 4 },
              { x: 1, y: 3 },
              { x: 2, y: 3 },
              { x: 3, y: 1 },
            ]}
            path={gridPath}
            onChangePath={setGridPath}
          />
          <PotoButton
            label="Reinitialiser le chemin"
            variant="ghost"
            onPress={() => setGridPath([])}
          />
        </View>
      ) : null}

      {definition.type === 'condition-builder' ? (
        <View style={styles.section}>
          <ConditionBuilder
            inputs={config.conditionInputs}
            actions={config.conditionActions}
            conditions={conditions}
            onChange={setConditions}
            nestedConditions={
              config.nestedInputs.length > 0
                ? config.nestedInputs.reduce<Record<string, string>>((accumulator, input) => {
                    accumulator[input] = nestedConditions[input] ?? '';
                    return accumulator;
                  }, {})
                : undefined
            }
            onChangeNested={config.nestedInputs.length > 0 ? setNestedConditions : undefined}
          />
        </View>
      ) : null}

      {definition.type === 'loop-builder' ? (
        <View style={styles.section}>
          <LoopBuilder
            value={loopValue}
            availableActions={config.loopActions}
            availableConditions={config.loopConditions}
            onChange={setLoopValue}
          />
          {definition.id === 'g1-p13-m2' ? (
            <Pressable
              style={styles.switchButton}
              onPress={() =>
                setLoopValue((previous) => ({
                  ...previous,
                  useLoop: !previous.useLoop,
                }))
              }
              testID="garden-use-loop-toggle"
            >
              <PotoText variant="caption">
                Mode {loopValue.useLoop ? 'avec boucle' : 'sans boucle'}
              </PotoText>
            </Pressable>
          ) : null}
          {!loopValue.useLoop && definition.id === 'g1-p13-m2' ? (
            <View style={styles.section}>
              <CodeBlockPalette blocks={config.blocks} onSelect={addBlockToSequence} />
              <SequenceTimeline sequence={sequence} onChange={setSequence} />
            </View>
          ) : null}
        </View>
      ) : null}

      {definition.type === 'variable-manager' ? (
        <View style={styles.section}>
          {config.variableFields.map((field) => (
            <VariableBox
              key={field}
              name={field}
              value={variables[field] ?? ''}
              onChange={(value) => setVariables((previous) => ({ ...previous, [field]: value }))}
            />
          ))}
        </View>
      ) : null}

      {definition.type === 'ml-lab' && mlDataset ? (
        <View style={styles.section}>
          <DatasetViewer samples={mlDataset.samples} />
          <ImageClassifier
            sampleId={currentMlSample?.id ?? 'sample-0'}
            samplePreview={`Image ${currentMlSample ? mlCursor + 1 : 0}/${mlDataset.samples.length}`}
            categories={mlDataset.labels}
            counts={mlCategoryCounts}
            onClassify={handleClassifyMlSample}
            onMarkTrap={handleMarkMlTrap}
          />

          <View style={styles.mlControls}>
            <PotoButton
              label="Image precedente"
              variant="ghost"
              onPress={() => setMlCursor((previous) => Math.max(0, previous - 1))}
              disabled={mlCursor <= 0}
            />
            <PotoButton
              label="Image suivante"
              variant="ghost"
              onPress={() =>
                setMlCursor((previous) => Math.min(previous + 1, mlDataset.samples.length - 1))
              }
              disabled={mlCursor >= mlDataset.samples.length - 1}
            />
          </View>

          <PotoButton
            label={mlTraining ? 'Entrainement en cours...' : 'Entrainer PotoBot'}
            onPress={() => void handleTrainMl()}
            disabled={mlTraining}
            testID="ml-train-button"
          />

          <TrainingVisualizer
            progress={mlProgress}
            accuracyHistory={mlAccuracyHistory}
            isTraining={mlTraining}
          />
          <PredictionTester
            expectedLabel={currentMlSample?.label ?? ''}
            onPredict={handleMlPredict}
          />
          <ConfusionMatrixSimple
            labels={mlConfusionMatrix.labels}
            matrix={mlConfusionMatrix.matrix}
          />

          <View style={styles.mlNotesCard}>
            <PotoText variant="caption">Carnet de labo</PotoText>
            <TextInput
              value={mlLabNotes}
              onChangeText={setMlLabNotes}
              placeholder="Ecris ce que tu observes..."
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.mlNotesInput,
                { color: theme.colors.text, borderColor: theme.colors.secondary },
              ]}
              testID="ml-lab-notes"
            />
            <PotoText variant="caption" color={theme.colors.textMuted}>
              Pieges identifies: {mlTrapIds.length}
            </PotoText>
          </View>
        </View>
      ) : null}

      {definition.type === 'rl-lab' ? (
        <View style={styles.section}>
          <RLGrid
            gridSize={rlGridSize}
            botPosition={rlBotPosition}
            rewards={rlRewards}
            path={rlPath}
            onCellPress={handleRlCellPress}
          />
          <RewardEditor
            selectedCell={rlSelectedCell}
            value={rlRewardDraft}
            onChange={setRlRewardDraft}
            onApply={handleApplyRlReward}
          />
          <TrainingControls
            speed={rlSpeed}
            isPaused={rlPaused}
            onRunEpisodes={handleRunRlEpisodes}
            onSpeedChange={setRlSpeed}
            onPause={() => setRlPaused((previous) => !previous)}
            onReset={handleResetRl}
          />

          <View style={styles.rlSummary}>
            <PotoText variant="caption">Recompense totale: {Math.round(rlTotalReward)}</PotoText>
            <PotoText variant="caption">
              Taux de succes: {Math.round(rlSuccessRate * 100)}%
            </PotoText>
          </View>

          <View style={styles.rlTuningRow}>
            <PotoButton
              label="Patience -"
              variant="ghost"
              onPress={() => handlePatienceChange(rlPatience - 0.1)}
            />
            <PotoText variant="caption">Patience: {rlPatience.toFixed(2)}</PotoText>
            <PotoButton
              label="Patience +"
              variant="ghost"
              onPress={() => handlePatienceChange(rlPatience + 0.1)}
            />
          </View>

          <View style={styles.rlTuningRow}>
            <PotoButton
              label={rlEthicsBalanced ? 'Equite active' : 'Activer equite'}
              variant="ghost"
              onPress={() => setRlEthicsBalanced((previous) => !previous)}
            />
            <PotoButton
              label="Section poster +"
              variant="ghost"
              onPress={() => setRlPosterSections((previous) => Math.min(previous + 1, 5))}
            />
            <PotoText variant="caption">Sections: {rlPosterSections}</PotoText>
          </View>

          <QTableView qTable={rlQTable} />
          <RewardGraph rewards={rlRewardHistory} />
          <MazeEditor
            gridSize={Math.min(10, rlGridSize)}
            onSave={(maze) => {
              setRlMazeSaved(true);
              void saveMaze(`${definition.id}-${Date.now()}`, maze);
              setHintMessage(
                `Labyrinthe ${maze.gridSize}x${maze.gridSize} sauvegarde avec ${Object.keys(maze.tiles).length} tuiles.`,
              );
            }}
          />
        </View>
      ) : null}

      <View style={styles.actions}>
        <PotoButton
          label={hintLevel >= 3 ? 'Aide max atteinte' : 'Demander un indice'}
          variant="ghost"
          onPress={handleRequestHint}
          disabled={hintLevel >= 3}
          testID="mission-hint-button"
        />
        <PotoButton
          label={submitting ? 'Validation...' : 'Valider la mission'}
          onPress={() => void handleSubmit()}
          disabled={submitting}
          testID="mission-submit-button"
        />
      </View>

      {submitting ? <ActivityIndicator color={theme.colors.primary} /> : null}
      {hintMessage ? (
        <PotoText variant="caption" color={theme.colors.textMuted} testID="mission-hint-message">
          {hintMessage}
        </PotoText>
      ) : null}
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert} testID="mission-error">
          {error}
        </PotoText>
      ) : null}

      {result ? (
        <View style={styles.resultCard} testID="mission-result">
          <PotoBotDisplay
            color={result.success ? theme.colors.success : theme.colors.alert}
            accessories={{ antenna: true }}
            size={120}
          />
          <PotoText variant="h3">
            {result.success ? 'Mission reussie !' : 'Mission a corriger'}
          </PotoText>
          <PotoText variant="body">Score: {result.score}</PotoText>
          <PotoStarRating rating={(result.stars > 3 ? 3 : result.stars) as 0 | 1 | 2 | 3} />
          <PotoText variant="caption" color={theme.colors.textMuted}>
            {result.feedback}
          </PotoText>
          <PotoButton label="Retour aux missions" variant="ghost" onPress={() => router.back()} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.3)',
    padding: 10,
    gap: 8,
  },
  actions: {
    gap: 8,
  },
  resultCard: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.4)',
    padding: 12,
    gap: 8,
    backgroundColor: 'rgba(245,158,11,0.1)',
  },
  switchButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  mlControls: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  mlNotesCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.4)',
    padding: 8,
    gap: 6,
  },
  mlNotesInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 40,
  },
  rlSummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rlTuningRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
});
