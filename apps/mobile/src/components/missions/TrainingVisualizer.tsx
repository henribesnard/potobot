import { StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface TrainingVisualizerProps {
  progress: number;
  accuracyHistory: number[];
  isTraining: boolean;
  testID?: string;
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function TrainingVisualizer({
  progress,
  accuracyHistory,
  isTraining,
  testID,
}: TrainingVisualizerProps) {
  const { theme } = useTheme();
  const safeProgress = clamp01(progress);

  return (
    <View style={styles.container} testID={testID ?? 'training-visualizer'}>
      <PotoText variant="h3">Entrainement</PotoText>
      <View style={[styles.track, { borderColor: theme.colors.primary }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${safeProgress * 100}%`,
              backgroundColor: theme.colors.primary,
            },
          ]}
          testID="training-progress-fill"
        />
      </View>
      <PotoText variant="caption" testID="training-progress-label">
        Progression: {Math.round(safeProgress * 100)}%
      </PotoText>
      <PotoText
        variant="caption"
        color={isTraining ? theme.colors.warning : theme.colors.success}
        testID="training-bot-state"
      >
        {isTraining ? 'PotoBot reflechit...' : 'PotoBot est pret.'}
      </PotoText>

      <View style={styles.curve}>
        {accuracyHistory.map((accuracy, index) => (
          <View
            key={`accuracy-${index}`}
            style={[
              styles.point,
              {
                borderColor: theme.colors.secondary,
                backgroundColor: 'rgba(20,184,166,0.2)',
              },
            ]}
            testID={`training-accuracy-point-${index}`}
          >
            <PotoText variant="caption">{Math.round(clamp01(accuracy) * 100)}%</PotoText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  track: {
    borderWidth: 1,
    borderRadius: 999,
    height: 12,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  curve: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  point: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
