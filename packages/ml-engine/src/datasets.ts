import { cloneImageData } from './features';
import type {
  BuiltInDataset,
  DatasetName,
  DatasetQuality,
  DatasetSample,
  ImageDataLike,
} from './types';

interface DatasetBlueprint {
  name: DatasetName;
  labels: Array<{ label: string; color: [number, number, number] }>;
}

function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

function clampByte(value: number): number {
  if (value < 0) return 0;
  if (value > 255) return 255;
  return Math.round(value);
}

function createImageData(
  color: [number, number, number],
  seed: number,
  noise: number,
): ImageDataLike {
  const width = 4;
  const height = 4;
  const data = new Uint8ClampedArray(width * height * 4);

  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const random = seededUnit(seed + pixel);
    const delta = (random - 0.5) * noise * 2;
    const red = clampByte(color[0] + delta);
    const green = clampByte(color[1] + delta * 0.8);
    const blue = clampByte(color[2] + delta * 1.2);

    const offset = pixel * 4;
    data[offset] = red;
    data[offset + 1] = green;
    data[offset + 2] = blue;
    data[offset + 3] = 255;
  }

  return { width, height, data };
}

function createSamplesForLabel(
  datasetName: DatasetName,
  label: string,
  color: [number, number, number],
  seedOffset: number,
): DatasetSample[] {
  const samples: DatasetSample[] = [];

  for (let index = 0; index < 10; index += 1) {
    const quality: DatasetQuality = index < 7 ? 'clean' : index < 9 ? 'noisy' : 'ambiguous';
    const noise = quality === 'clean' ? 12 : quality === 'noisy' ? 34 : 58;
    samples.push({
      id: `${datasetName}-${label}-${index + 1}`,
      label,
      quality,
      isTrap: quality === 'ambiguous',
      image: createImageData(color, seedOffset + index * 17, noise),
    });
  }

  return samples;
}

function buildDataset(blueprint: DatasetBlueprint): BuiltInDataset {
  const samples = blueprint.labels.flatMap((entry, index) =>
    createSamplesForLabel(blueprint.name, entry.label, entry.color, 1000 + index * 100),
  );

  return {
    name: blueprint.name,
    labels: blueprint.labels.map((entry) => entry.label),
    samples,
  };
}

const DATASET_BLUEPRINTS: DatasetBlueprint[] = [
  {
    name: 'fruits',
    labels: [
      { label: 'fruit_mur', color: [225, 60, 45] },
      { label: 'fruit_pourri', color: [95, 70, 55] },
      { label: 'caillou', color: [130, 130, 135] },
    ],
  },
  {
    name: 'animals',
    labels: [
      { label: 'chat', color: [140, 112, 86] },
      { label: 'chien', color: [160, 125, 90] },
      { label: 'oiseau', color: [90, 150, 195] },
    ],
  },
  {
    name: 'shapes',
    labels: [
      { label: 'rond', color: [220, 70, 70] },
      { label: 'carre', color: [70, 220, 90] },
      { label: 'triangle', color: [80, 90, 220] },
    ],
  },
  {
    name: 'colors',
    labels: [
      { label: 'rouge', color: [230, 50, 60] },
      { label: 'bleu', color: [55, 85, 230] },
      { label: 'vert', color: [50, 220, 80] },
    ],
  },
];

const BUILT_IN_DATASETS = DATASET_BLUEPRINTS.reduce<Record<DatasetName, BuiltInDataset>>(
  (accumulator, blueprint) => {
    accumulator[blueprint.name] = buildDataset(blueprint);
    return accumulator;
  },
  {} as Record<DatasetName, BuiltInDataset>,
);

function cloneDataset(dataset: BuiltInDataset): BuiltInDataset {
  return {
    name: dataset.name,
    labels: [...dataset.labels],
    samples: dataset.samples.map((sample) => ({
      ...sample,
      image: cloneImageData(sample.image),
    })),
  };
}

export function getBuiltInDataset(name: DatasetName): BuiltInDataset {
  return cloneDataset(BUILT_IN_DATASETS[name]);
}

export function listBuiltInDatasets(): BuiltInDataset[] {
  return (Object.keys(BUILT_IN_DATASETS) as DatasetName[]).map((name) =>
    cloneDataset(BUILT_IN_DATASETS[name]),
  );
}

export function getMissionDatasetName(planetId: number): DatasetName {
  if (planetId === 21) {
    return 'fruits';
  }
  if (planetId === 22) {
    return 'animals';
  }
  return 'shapes';
}
