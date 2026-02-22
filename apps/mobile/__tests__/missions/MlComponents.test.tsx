import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { getBuiltInDataset, type DatasetSample } from '@potobot/ml-engine';
import { ThemeProvider } from '@potobot/ui';
import {
  ConfusionMatrixSimple,
  DatasetViewer,
  ImageClassifier,
  PredictionTester,
  TrainingVisualizer,
} from '../../src/components/missions';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('ML mission components', () => {
  const fruitsDataset = getBuiltInDataset('fruits');
  const sample = fruitsDataset.samples[0] as DatasetSample;

  // T-6.12 ImageClassifier affiche l'image et les categories
  it("T-6.12 ImageClassifier affiche l'image et les categories", () => {
    renderWithTheme(
      <ImageClassifier
        sampleId={sample.id}
        samplePreview="Fruit rouge"
        categories={['fruit_mur', 'fruit_pourri', 'caillou']}
        counts={{ fruit_mur: 2, fruit_pourri: 1, caillou: 0 }}
        onClassify={jest.fn()}
      />,
    );

    expect(screen.getByText(sample.id)).toBeTruthy();
    expect(screen.getByTestId('image-classifier-category-fruit_mur')).toBeTruthy();
    expect(screen.getByTestId('image-classifier-category-fruit_pourri')).toBeTruthy();
  });

  // T-6.13 ImageClassifier permet le swipe pour classer
  it('T-6.13 ImageClassifier permet le swipe', () => {
    const onClassify = jest.fn();
    renderWithTheme(
      <ImageClassifier
        sampleId={sample.id}
        samplePreview="Fruit rouge"
        categories={['fruit_mur', 'fruit_pourri']}
        counts={{ fruit_mur: 0, fruit_pourri: 0 }}
        onClassify={onClassify}
      />,
    );

    fireEvent.press(screen.getByTestId('image-classifier-swipe-left'));
    expect(onClassify).toHaveBeenCalledWith('fruit_mur', 'left');
  });

  // T-6.14 ImageClassifier met a jour le compteur par categorie
  it('T-6.14 ImageClassifier met a jour le compteur', () => {
    function Wrapper() {
      const [counts, setCounts] = useState<Record<string, number>>({
        fruit_mur: 0,
        fruit_pourri: 0,
      });
      return (
        <ImageClassifier
          sampleId={sample.id}
          samplePreview="Fruit rouge"
          categories={['fruit_mur', 'fruit_pourri']}
          counts={counts}
          onClassify={(category) =>
            setCounts((previous) => ({
              ...previous,
              [category]: (previous[category] ?? 0) + 1,
            }))
          }
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('image-classifier-category-fruit_mur'));
    expect(screen.getByTestId('image-classifier-count-fruit_mur').children.join('')).toContain('1');
  });

  // T-6.15 DatasetViewer affiche toutes les images avec labels
  it('T-6.15 DatasetViewer affiche les images avec labels', () => {
    const samples = fruitsDataset.samples.slice(0, 5);
    renderWithTheme(<DatasetViewer samples={samples} />);

    for (const item of samples) {
      expect(screen.getByTestId(`dataset-sample-${item.id}`)).toBeTruthy();
    }
  });

  // T-6.16 DatasetViewer affiche le nombre d'images par categorie
  it('T-6.16 DatasetViewer affiche les compteurs par categorie', () => {
    renderWithTheme(<DatasetViewer samples={fruitsDataset.samples} />);
    expect(screen.getByTestId('dataset-count-fruit_mur')).toBeTruthy();
    expect(screen.getByTestId('dataset-count-fruit_pourri')).toBeTruthy();
    expect(screen.getByTestId('dataset-count-caillou')).toBeTruthy();
  });

  // T-6.17 TrainingVisualizer affiche la progression de l'entrainement
  it('T-6.17 TrainingVisualizer affiche la progression', () => {
    renderWithTheme(<TrainingVisualizer progress={0.6} accuracyHistory={[0.4]} isTraining />);
    expect(screen.getByTestId('training-progress-label').children.join('')).toContain('60%');
    expect(screen.getByTestId('training-progress-fill')).toBeTruthy();
  });

  // T-6.18 TrainingVisualizer met a jour la courbe de precision
  it('T-6.18 TrainingVisualizer met a jour la courbe', () => {
    const { rerender } = renderWithTheme(
      <TrainingVisualizer progress={0.2} accuracyHistory={[0.2]} isTraining />,
    );

    rerender(
      <ThemeProvider>
        <TrainingVisualizer progress={0.8} accuracyHistory={[0.2, 0.8]} isTraining={false} />
      </ThemeProvider>,
    );

    expect(screen.getByText('80%')).toBeTruthy();
  });

  // T-6.19 PredictionTester soumet une image et affiche la prediction
  it('T-6.19 PredictionTester soumet une image et affiche prediction', async () => {
    const onPredict = jest.fn().mockResolvedValue({ label: 'chat', confidence: 0.82 });
    renderWithTheme(<PredictionTester expectedLabel="chat" onPredict={onPredict} />);

    fireEvent.press(screen.getByTestId('prediction-run-button'));

    await waitFor(() => {
      expect(screen.getByTestId('prediction-label').children.join('')).toContain('chat');
    });
    expect(screen.getByTestId('prediction-confidence').children.join('')).toContain('82%');
  });

  // T-6.20 PredictionTester affiche correct/incorrect apres feedback
  it('T-6.20 PredictionTester affiche un feedback correct/incorrect', async () => {
    const onPredict = jest.fn().mockResolvedValue({ label: 'chat', confidence: 0.82 });
    renderWithTheme(<PredictionTester expectedLabel="chat" onPredict={onPredict} />);

    fireEvent.press(screen.getByTestId('prediction-run-button'));
    await waitFor(() => {
      expect(screen.getByTestId('prediction-feedback-incorrect')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('prediction-feedback-incorrect'));
    expect(screen.getByTestId('prediction-feedback-result').children.join('')).toContain(
      'incorrect',
    );
  });

  // T-6.21 ConfusionMatrixSimple affiche une grille correcte
  it('T-6.21 ConfusionMatrixSimple affiche une grille correcte', () => {
    renderWithTheme(
      <ConfusionMatrixSimple
        labels={['chat', 'chien']}
        matrix={[
          [3, 1],
          [0, 4],
        ]}
      />,
    );

    expect(screen.getByTestId('confusion-cell-0-0')).toBeTruthy();
    expect(screen.getByTestId('confusion-cell-0-1')).toBeTruthy();
    expect(screen.getByTestId('confusion-cell-1-0')).toBeTruthy();
    expect(screen.getByTestId('confusion-cell-1-1')).toBeTruthy();
  });
});
