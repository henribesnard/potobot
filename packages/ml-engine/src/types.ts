export interface ImageDataLike {
  width: number;
  height: number;
  data: Uint8ClampedArray | number[];
}

export type DatasetName = 'fruits' | 'animals' | 'shapes' | 'colors';
export type DatasetQuality = 'clean' | 'noisy' | 'ambiguous';

export interface DatasetSample {
  id: string;
  label: string;
  image: ImageDataLike;
  quality: DatasetQuality;
  isTrap: boolean;
}

export interface BuiltInDataset {
  name: DatasetName;
  labels: string[];
  samples: DatasetSample[];
}

export interface PredictionResult {
  label: string;
  confidence: number;
}

export interface ConfusionMatrix {
  labels: string[];
  matrix: number[][];
  totals: Record<string, { tp: number; fp: number; fn: number }>;
}

export interface SerializedSimpleClassifier {
  version: 1;
  k: number;
  expectedLabels: string[];
  examples: Array<{ label: string; features: number[] }>;
  accuracy: number;
  accuracyHistory: number[];
  confusionMatrix: ConfusionMatrix;
}

export type Action = 'up' | 'down' | 'left' | 'right';

export interface GridPosition {
  x: number;
  y: number;
}

export type RewardMap = Record<string, number>;

export interface EpisodeResult {
  path: GridPosition[];
  totalReward: number;
  reachedGoal: boolean;
  steps: number;
}

export interface QCellValues {
  up: number;
  down: number;
  left: number;
  right: number;
}

export interface QTableVisualization {
  cells: Array<{
    position: GridPosition;
    values: QCellValues;
    bestAction: Action;
  }>;
}
