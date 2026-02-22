import { SimpleClassifier, getBuiltInDataset } from '../src';

describe('ML engine integration scenarios', () => {
  // T-6.47 Les datasets sont charges depuis le stockage sans lag
  it('T-6.47 charge rapidement les datasets preconstruits', () => {
    const startedAt = Date.now();
    const fruits = getBuiltInDataset('fruits');
    const animals = getBuiltInDataset('animals');
    const shapes = getBuiltInDataset('shapes');
    const colors = getBuiltInDataset('colors');
    const elapsedMs = Date.now() - startedAt;

    expect(fruits.samples).toHaveLength(30);
    expect(animals.samples).toHaveLength(30);
    expect(shapes.samples).toHaveLength(30);
    expect(colors.samples).toHaveLength(30);
    expect(elapsedMs).toBeLessThan(250);
  });

  // T-6.48 TensorFlow.js fonctionne cote client (pas de serveur)
  it('T-6.48 entraine et predit sans appel reseau', async () => {
    const originalFetch = globalThis.fetch;
    const fetchSpy = jest.fn();
    (globalThis as { fetch?: typeof fetch }).fetch = fetchSpy as unknown as typeof fetch;

    try {
      const classifier = new SimpleClassifier();
      const dataset = getBuiltInDataset('animals');
      for (const sample of dataset.samples.slice(0, 12)) {
        classifier.addExample(sample.image, sample.label);
      }

      await classifier.train();
      await classifier.predict(dataset.samples[12]!.image);

      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      if (originalFetch) {
        (globalThis as { fetch?: typeof fetch }).fetch = originalFetch;
      } else {
        delete (globalThis as { fetch?: typeof fetch }).fetch;
      }
    }
  });

  // T-6.49 Les predictions sont < 2 secondes sur un appareil moyen
  it('T-6.49 calcule une prediction en moins de 2 secondes', async () => {
    const classifier = new SimpleClassifier();
    const dataset = getBuiltInDataset('fruits');
    for (const sample of dataset.samples) {
      classifier.addExample(sample.image, sample.label);
    }
    await classifier.train();

    const startedAt = Date.now();
    await classifier.predict(dataset.samples[0]!.image);
    const elapsedMs = Date.now() - startedAt;

    expect(elapsedMs).toBeLessThan(2000);
  });

  // T-6.50 Les modeles sont sauvegardes localement entre les sessions
  it('T-6.50 exporte puis recharge un modele sans perdre la prediction', async () => {
    const first = new SimpleClassifier();
    const dataset = getBuiltInDataset('colors');
    for (const sample of dataset.samples.slice(0, 18)) {
      first.addExample(sample.image, sample.label);
    }
    await first.train();

    const saved = JSON.parse(JSON.stringify(first.exportModel()));

    const second = new SimpleClassifier();
    second.importModel(saved);

    const target = dataset.samples[20]!;
    const predictionA = await first.predict(target.image);
    const predictionB = await second.predict(target.image);

    expect(predictionB.label).toBe(predictionA.label);
    expect(predictionB.confidence).toBeGreaterThanOrEqual(0);
    expect(predictionB.confidence).toBeLessThanOrEqual(1);
  });
});
