import { SimpleClassifier } from '../src';
import type { ImageDataLike } from '../src';

function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 39.113 + 11.73) * 30427.725;
  return raw - Math.floor(raw);
}

function buildImage(
  color: [number, number, number],
  seed: number,
  noise: number = 10,
): ImageDataLike {
  const width = 4;
  const height = 4;
  const data = new Uint8ClampedArray(width * height * 4);

  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const random = seededUnit(seed + pixel);
    const delta = (random - 0.5) * noise * 2;
    const offset = pixel * 4;
    data[offset] = Math.max(0, Math.min(255, Math.round(color[0] + delta)));
    data[offset + 1] = Math.max(0, Math.min(255, Math.round(color[1] + delta * 0.8)));
    data[offset + 2] = Math.max(0, Math.min(255, Math.round(color[2] + delta * 1.2)));
    data[offset + 3] = 255;
  }

  return { width, height, data };
}

function addSeries(
  classifier: SimpleClassifier,
  label: string,
  color: [number, number, number],
  count: number,
  noise: number,
  seedStart: number,
): void {
  for (let index = 0; index < count; index += 1) {
    classifier.addExample(buildImage(color, seedStart + index * 13, noise), label);
  }
}

async function evaluateAccuracy(
  classifier: SimpleClassifier,
  samples: Array<{ image: ImageDataLike; label: string }>,
): Promise<number> {
  let correct = 0;
  for (const sample of samples) {
    const prediction = await classifier.predict(sample.image);
    if (prediction.label === sample.label) {
      correct += 1;
    }
  }

  return samples.length > 0 ? correct / samples.length : 0;
}

describe('SimpleClassifier', () => {
  // T-6.1 SimpleClassifier.addExample() ajoute un exemple au dataset
  it('T-6.1 addExample() ajoute un exemple', () => {
    const classifier = new SimpleClassifier();
    classifier.addExample(buildImage([220, 70, 60], 1), 'fruit_mur');

    expect(classifier.getDatasetSize()).toBe(1);
    expect(classifier.getLabelCounts().fruit_mur).toBe(1);
  });

  // T-6.2 SimpleClassifier.addExample() rejette une image invalide
  it('T-6.2 addExample() rejette une image invalide', () => {
    const classifier = new SimpleClassifier();

    expect(() =>
      classifier.addExample({ width: 0, height: 0, data: new Uint8ClampedArray() }, 'fruit_mur'),
    ).toThrow();
  });

  // T-6.3 SimpleClassifier.train() entraine le modele avec callback de progression
  it('T-6.3 train() appelle le callback de progression', async () => {
    const classifier = new SimpleClassifier();
    addSeries(classifier, 'chat', [140, 112, 86], 4, 10, 10);
    addSeries(classifier, 'chien', [165, 130, 95], 4, 10, 70);

    const progress: Array<{ epoch: number; accuracy: number }> = [];
    await classifier.train((epoch, accuracy) => {
      progress.push({ epoch, accuracy });
    });

    expect(progress).toHaveLength(5);
    expect(progress[0]?.epoch).toBe(1);
    expect(progress[4]?.epoch).toBe(5);
  });

  // T-6.4 SimpleClassifier.train() echoue si moins de 2 categories
  it('T-6.4 train() echoue avec une seule categorie', async () => {
    const classifier = new SimpleClassifier();
    addSeries(classifier, 'chat', [140, 112, 86], 3, 8, 10);

    await expect(classifier.train()).rejects.toThrow(/2 categories/i);
  });

  // T-6.5 SimpleClassifier.train() echoue si une categorie a 0 exemple
  it('T-6.5 train() echoue si expectedLabels contient une categorie vide', async () => {
    const classifier = new SimpleClassifier({ expectedLabels: ['chat', 'chien'] });
    addSeries(classifier, 'chat', [140, 112, 86], 3, 8, 10);

    await expect(classifier.train()).rejects.toThrow(/aucun exemple/i);
  });

  // T-6.6 SimpleClassifier.predict() retourne un label et une confiance
  it('T-6.6 predict() retourne un label et une confiance', async () => {
    const classifier = new SimpleClassifier();
    addSeries(classifier, 'rouge', [230, 50, 60], 5, 12, 11);
    addSeries(classifier, 'bleu', [55, 85, 230], 5, 12, 99);
    await classifier.train();

    const prediction = await classifier.predict(buildImage([240, 60, 70], 200, 7));

    expect(typeof prediction.label).toBe('string');
    expect(typeof prediction.confidence).toBe('number');
  });

  // T-6.7 SimpleClassifier.predict() retourne une confiance entre 0 et 1
  it('T-6.7 predict() retourne une confiance entre 0 et 1', async () => {
    const classifier = new SimpleClassifier();
    addSeries(classifier, 'rouge', [230, 50, 60], 5, 12, 11);
    addSeries(classifier, 'bleu', [55, 85, 230], 5, 12, 99);
    await classifier.train();

    const prediction = await classifier.predict(buildImage([240, 60, 70], 200, 7));
    expect(prediction.confidence).toBeGreaterThanOrEqual(0);
    expect(prediction.confidence).toBeLessThanOrEqual(1);
  });

  // T-6.8 SimpleClassifier.getAccuracy() retourne un nombre entre 0 et 1
  it('T-6.8 getAccuracy() retourne un nombre entre 0 et 1', async () => {
    const classifier = new SimpleClassifier();
    addSeries(classifier, 'fruit_mur', [225, 60, 45], 6, 16, 13);
    addSeries(classifier, 'fruit_pourri', [95, 70, 55], 6, 16, 91);
    await classifier.train();

    const accuracy = classifier.getAccuracy();
    expect(accuracy).toBeGreaterThanOrEqual(0);
    expect(accuracy).toBeLessThanOrEqual(1);
  });

  // T-6.9 SimpleClassifier.reset() vide le dataset et le modele
  it('T-6.9 reset() vide le dataset et les metriques', async () => {
    const classifier = new SimpleClassifier();
    addSeries(classifier, 'fruit_mur', [225, 60, 45], 4, 12, 22);
    addSeries(classifier, 'caillou', [130, 130, 135], 4, 12, 77);
    await classifier.train();

    classifier.reset();

    expect(classifier.getDatasetSize()).toBe(0);
    expect(classifier.getAccuracy()).toBe(0);
    expect(classifier.getConfusionMatrix().labels).toHaveLength(0);
  });

  // T-6.10 Un modele avec plus d'exemples a une meilleure precision
  it("T-6.10 plus d'exemples augmente la precision", async () => {
    const fewExamples = new SimpleClassifier();
    addSeries(fewExamples, 'chat', [140, 112, 86], 1, 6, 1);
    addSeries(fewExamples, 'chien', [160, 126, 94], 1, 6, 2);
    await fewExamples.train();

    const manyExamples = new SimpleClassifier();
    addSeries(manyExamples, 'chat', [140, 112, 86], 8, 18, 100);
    addSeries(manyExamples, 'chien', [160, 126, 94], 8, 18, 300);
    await manyExamples.train();

    expect(manyExamples.getAccuracy()).toBeGreaterThan(fewExamples.getAccuracy());
  });

  // T-6.11 Un modele avec des donnees diversifiees generalise mieux
  it('T-6.11 donnees diversifiees generalisent mieux', async () => {
    const narrow = new SimpleClassifier();
    addSeries(narrow, 'classe_a', [120, 120, 120], 6, 2, 10);
    addSeries(narrow, 'classe_b', [124, 124, 124], 6, 2, 20);
    await narrow.train();

    const diverse = new SimpleClassifier();
    addSeries(diverse, 'classe_a', [190, 70, 70], 6, 14, 100);
    addSeries(diverse, 'classe_a', [170, 60, 60], 6, 14, 200);
    addSeries(diverse, 'classe_b', [70, 70, 190], 6, 14, 300);
    addSeries(diverse, 'classe_b', [60, 60, 170], 6, 14, 400);
    await diverse.train();

    const holdoutSamples: Array<{ image: ImageDataLike; label: string }> = [];
    for (let index = 0; index < 10; index += 1) {
      holdoutSamples.push({
        image: buildImage([180, 65, 65], 500 + index, 16),
        label: 'classe_a',
      });
      holdoutSamples.push({
        image: buildImage([65, 65, 180], 700 + index, 16),
        label: 'classe_b',
      });
    }

    const narrowAccuracy = await evaluateAccuracy(narrow, holdoutSamples);
    const diverseAccuracy = await evaluateAccuracy(diverse, holdoutSamples);
    expect(diverseAccuracy).toBeGreaterThan(narrowAccuracy);
  });
});
