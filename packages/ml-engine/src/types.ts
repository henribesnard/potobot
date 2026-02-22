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
