import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { PredictionResult } from '@potobot/ml-engine';
import { PotoText, useTheme } from '@potobot/ui';

interface PredictionTesterProps {
  expectedLabel: string;
  onPredict: () => Promise<PredictionResult>;
  testID?: string;
}

export function PredictionTester({ expectedLabel, onPredict, testID }: PredictionTesterProps) {
  const { theme } = useTheme();
  const [isRunning, setIsRunning] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | ''>('');
  const [error, setError] = useState('');

  const handlePredict = async () => {
    setIsRunning(true);
    setError('');
    setFeedback('');
    try {
      const result = await onPredict();
      setPrediction(result);
    } catch (predictError) {
      setPrediction(null);
      setError(predictError instanceof Error ? predictError.message : 'Prediction impossible');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <View style={styles.container} testID={testID ?? 'prediction-tester'}>
      <PotoText variant="h3">Tester la prediction</PotoText>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        Etiquette attendue: {expectedLabel || 'inconnue'}
      </PotoText>
      <Pressable
        style={[styles.predictButton, { borderColor: theme.colors.primary }]}
        onPress={() => void handlePredict()}
        testID="prediction-run-button"
      >
        <PotoText variant="caption">{isRunning ? 'Analyse...' : 'Soumettre une image'}</PotoText>
      </Pressable>

      {prediction ? (
        <View style={styles.result}>
          <PotoText variant="caption" testID="prediction-label">
            Prediction: {prediction.label}
          </PotoText>
          <PotoText variant="caption" testID="prediction-confidence">
            Confiance: {Math.round(prediction.confidence * 100)}%
          </PotoText>
          <View style={styles.feedbackActions}>
            <Pressable
              style={[styles.feedbackButton, { borderColor: theme.colors.success }]}
              onPress={() => setFeedback('correct')}
              testID="prediction-feedback-correct"
            >
              <PotoText variant="caption">Correct</PotoText>
            </Pressable>
            <Pressable
              style={[styles.feedbackButton, { borderColor: theme.colors.alert }]}
              onPress={() => setFeedback('incorrect')}
              testID="prediction-feedback-incorrect"
            >
              <PotoText variant="caption">Incorrect</PotoText>
            </Pressable>
          </View>
        </View>
      ) : null}

      {feedback ? (
        <PotoText
          variant="caption"
          color={feedback === 'correct' ? theme.colors.success : theme.colors.alert}
          testID="prediction-feedback-result"
        >
          {feedback === 'correct' ? 'Feedback: correct' : 'Feedback: incorrect'}
        </PotoText>
      ) : null}

      {error ? (
        <PotoText variant="caption" color={theme.colors.alert} testID="prediction-error">
          {error}
        </PotoText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  predictButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  result: {
    gap: 6,
  },
  feedbackActions: {
    flexDirection: 'row',
    gap: 8,
  },
  feedbackButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
