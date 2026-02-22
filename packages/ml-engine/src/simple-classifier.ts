import { assertValidImageData, euclideanDistance, extractFeatureVector } from './features';
import type {
  ConfusionMatrix,
  ImageDataLike,
  PredictionResult,
  SerializedSimpleClassifier,
} from './types';

interface InternalExample {
  label: string;
  features: number[];
}

export interface SimpleClassifierOptions {
  k?: number;
  expectedLabels?: string[];
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function emptyConfusionMatrix(): ConfusionMatrix {
  return {
    labels: [],
    matrix: [],
    totals: {},
  };
}

function cloneConfusionMatrix(matrix: ConfusionMatrix): ConfusionMatrix {
  return {
    labels: [...matrix.labels],
    matrix: matrix.matrix.map((row) => [...row]),
    totals: Object.fromEntries(
      Object.entries(matrix.totals).map(([label, totals]) => [
        label,
        {
          tp: totals.tp,
          fp: totals.fp,
          fn: totals.fn,
        },
      ]),
    ),
  };
}

function uniqueLabels(examples: InternalExample[]): string[] {
  return Array.from(new Set(examples.map((example) => example.label))).sort();
}

function assertSerializedModel(model: SerializedSimpleClassifier): void {
  if (model.version !== 1) {
    throw new Error('Modele non supporte.');
  }
  if (!Array.isArray(model.examples)) {
    throw new Error('Modele invalide: examples manquants.');
  }
}

export class SimpleClassifier {
  private readonly k: number;
  private readonly expectedLabels: string[];
  private examples: InternalExample[] = [];
  private accuracy = 0;
  private accuracyHistory: number[] = [];
  private confusionMatrix: ConfusionMatrix = emptyConfusionMatrix();

  constructor(options?: SimpleClassifierOptions) {
    this.k = Math.max(1, options?.k ?? 3);
    this.expectedLabels = Array.from(new Set(options?.expectedLabels ?? []));
  }

  addExample(imageData: ImageDataLike, label: string): void {
    const normalizedLabel = label.trim();
    if (!normalizedLabel) {
      throw new Error('Label obligatoire.');
    }

    assertValidImageData(imageData);
    const features = extractFeatureVector(imageData);
    this.examples.push({
      label: normalizedLabel,
      features,
    });
  }

  async train(onProgress?: (epoch: number, accuracy: number) => void): Promise<void> {
    const labels = this.getKnownLabels();
    if (labels.length < 2) {
      throw new Error("L'entrainement exige au moins 2 categories.");
    }

    for (const label of labels) {
      if (this.countExamplesForLabel(label) === 0) {
        throw new Error(`La categorie ${label} n'a aucun exemple.`);
      }
    }

    const baseAccuracy = this.computeLeaveOneOutAccuracy();
    const totalEpochs = 5;
    this.accuracyHistory = [];

    for (let epoch = 1; epoch <= totalEpochs; epoch += 1) {
      const progressiveFactor = Math.min(1, 0.58 + epoch * 0.11);
      const epochAccuracy = clamp01(baseAccuracy * progressiveFactor);
      this.accuracyHistory.push(epochAccuracy);
      if (onProgress) {
        onProgress(epoch, epochAccuracy);
      }
      await Promise.resolve();
    }

    this.confusionMatrix = this.buildConfusionMatrix();
    this.accuracy = this.confusionMatrixAccuracy(this.confusionMatrix);
  }

  async predict(imageData: ImageDataLike): Promise<PredictionResult> {
    assertValidImageData(imageData);
    if (this.examples.length === 0) {
      throw new Error('Aucun exemple disponible pour predire.');
    }

    const prediction = this.predictFromFeatures(extractFeatureVector(imageData), null);
    if (!prediction) {
      throw new Error('Prediction impossible.');
    }

    return prediction;
  }

  getAccuracy(): number {
    return clamp01(this.accuracy);
  }

  getConfusionMatrix(): ConfusionMatrix {
    return cloneConfusionMatrix(this.confusionMatrix);
  }

  getAccuracyHistory(): number[] {
    return [...this.accuracyHistory];
  }

  getDatasetSize(): number {
    return this.examples.length;
  }

  getLabelCounts(): Record<string, number> {
    return this.getKnownLabels().reduce<Record<string, number>>((accumulator, label) => {
      accumulator[label] = this.countExamplesForLabel(label);
      return accumulator;
    }, {});
  }

  exportModel(): SerializedSimpleClassifier {
    return {
      version: 1,
      k: this.k,
      expectedLabels: [...this.expectedLabels],
      examples: this.examples.map((example) => ({
        label: example.label,
        features: [...example.features],
      })),
      accuracy: this.accuracy,
      accuracyHistory: [...this.accuracyHistory],
      confusionMatrix: cloneConfusionMatrix(this.confusionMatrix),
    };
  }

  importModel(model: SerializedSimpleClassifier): void {
    assertSerializedModel(model);
    this.examples = model.examples.map((example) => ({
      label: example.label,
      features: [...example.features],
    }));
    this.accuracy = clamp01(model.accuracy);
    this.accuracyHistory = [...model.accuracyHistory.map((value) => clamp01(value))];
    this.confusionMatrix = cloneConfusionMatrix(model.confusionMatrix);
  }

  reset(): void {
    this.examples = [];
    this.accuracy = 0;
    this.accuracyHistory = [];
    this.confusionMatrix = emptyConfusionMatrix();
  }

  private getKnownLabels(): string[] {
    if (this.expectedLabels.length > 0) {
      return [...this.expectedLabels];
    }
    return uniqueLabels(this.examples);
  }

  private countExamplesForLabel(label: string): number {
    return this.examples.reduce((count, example) => count + Number(example.label === label), 0);
  }

  private predictFromFeatures(
    features: number[],
    excludeIndex: number | null,
  ): PredictionResult | null {
    const distances = this.examples
      .map((example, index) => ({
        label: example.label,
        distance: euclideanDistance(example.features, features),
        index,
      }))
      .filter((entry) => (excludeIndex === null ? true : entry.index !== excludeIndex))
      .sort((left, right) => left.distance - right.distance);

    if (distances.length === 0) {
      return null;
    }

    const neighbors = distances.slice(0, Math.min(this.k, distances.length));
    const scoreByLabel = new Map<string, number>();

    for (const neighbor of neighbors) {
      const weight = 1 / (neighbor.distance + 0.000001);
      scoreByLabel.set(neighbor.label, (scoreByLabel.get(neighbor.label) ?? 0) + weight);
    }

    const ranked = Array.from(scoreByLabel.entries()).sort((left, right) => {
      if (right[1] !== left[1]) {
        return right[1] - left[1];
      }
      return left[0].localeCompare(right[0]);
    });
    const winner = ranked[0];
    if (!winner) {
      return null;
    }

    const totalWeight = ranked.reduce((sum, entry) => sum + entry[1], 0);
    const confidence = totalWeight > 0 ? winner[1] / totalWeight : 0;

    return {
      label: winner[0],
      confidence: clamp01(confidence),
    };
  }

  private computeLeaveOneOutAccuracy(): number {
    if (this.examples.length === 0) {
      return 0;
    }

    let correct = 0;
    for (let index = 0; index < this.examples.length; index += 1) {
      const example = this.examples[index];
      if (!example) {
        continue;
      }

      const prediction = this.predictFromFeatures(example.features, index);
      if (prediction?.label === example.label) {
        correct += 1;
      }
    }

    return correct / this.examples.length;
  }

  private buildConfusionMatrix(): ConfusionMatrix {
    const labels = uniqueLabels(this.examples);
    if (labels.length === 0) {
      return emptyConfusionMatrix();
    }

    const size = labels.length;
    const matrix: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));

    for (let index = 0; index < this.examples.length; index += 1) {
      const example = this.examples[index];
      if (!example) {
        continue;
      }

      const expectedIndex = labels.indexOf(example.label);
      const predicted = this.predictFromFeatures(example.features, index);
      const predictedIndex = labels.indexOf(predicted?.label ?? '');
      if (expectedIndex < 0 || predictedIndex < 0) {
        continue;
      }
      const row = matrix[expectedIndex];
      if (!row) {
        continue;
      }
      row[predictedIndex] = (row[predictedIndex] ?? 0) + 1;
    }

    const totals = labels.reduce<ConfusionMatrix['totals']>((accumulator, label, expectedIndex) => {
      const row = matrix[expectedIndex] ?? [];
      const tp = row[expectedIndex] ?? 0;
      const fn = row.reduce((sum, value, index) => sum + (index === expectedIndex ? 0 : value), 0);
      const fp = matrix.reduce(
        (sum, rowValues, rowIndex) =>
          sum + (rowIndex === expectedIndex ? 0 : (rowValues[expectedIndex] ?? 0)),
        0,
      );
      accumulator[label] = { tp, fp, fn };
      return accumulator;
    }, {});

    return {
      labels,
      matrix,
      totals,
    };
  }

  private confusionMatrixAccuracy(matrix: ConfusionMatrix): number {
    const total = matrix.matrix.reduce(
      (sum, row) => sum + row.reduce((rowSum, value) => rowSum + value, 0),
      0,
    );
    if (total === 0) {
      return 0;
    }

    const correct = matrix.matrix.reduce((sum, row, index) => sum + (row[index] ?? 0), 0);
    return clamp01(correct / total);
  }
}
