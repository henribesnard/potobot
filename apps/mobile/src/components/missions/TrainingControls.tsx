import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface TrainingControlsProps {
  speed: number;
  isPaused: boolean;
  onRunEpisodes: (episodes: number) => void;
  onSpeedChange: (speed: number) => void;
  onPause: () => void;
  onReset: () => void;
  testID?: string;
}

function clampSpeed(value: number): number {
  if (value < 1) return 1;
  if (value > 5) return 5;
  return value;
}

export function TrainingControls({
  speed,
  isPaused,
  onRunEpisodes,
  onSpeedChange,
  onPause,
  onReset,
  testID,
}: TrainingControlsProps) {
  const { theme } = useTheme();
  const safeSpeed = clampSpeed(speed);

  return (
    <View style={styles.container} testID={testID ?? 'training-controls'}>
      <PotoText variant="h3">Controles d entrainement</PotoText>
      <View style={styles.actions}>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.primary }]}
          onPress={() => onRunEpisodes(1)}
          testID="training-run-1"
        >
          <PotoText variant="caption">Lancer 1 essai</PotoText>
        </Pressable>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.primary }]}
          onPress={() => onRunEpisodes(10)}
          testID="training-run-10"
        >
          <PotoText variant="caption">Lancer 10 essais</PotoText>
        </Pressable>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.primary }]}
          onPress={() => onRunEpisodes(100)}
          testID="training-run-100"
        >
          <PotoText variant="caption">Lancer 100 essais</PotoText>
        </Pressable>
      </View>

      <View style={styles.speedRow}>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.textMuted }]}
          onPress={() => onSpeedChange(clampSpeed(safeSpeed - 1))}
          testID="training-speed-down"
        >
          <PotoText variant="caption">Vitesse -</PotoText>
        </Pressable>
        <PotoText variant="caption" testID="training-speed-value">
          x{safeSpeed}
        </PotoText>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.textMuted }]}
          onPress={() => onSpeedChange(clampSpeed(safeSpeed + 1))}
          testID="training-speed-up"
        >
          <PotoText variant="caption">Vitesse +</PotoText>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.warning }]}
          onPress={onPause}
          testID="training-pause"
        >
          <PotoText variant="caption">{isPaused ? 'Reprendre' : 'Pause'}</PotoText>
        </Pressable>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.alert }]}
          onPress={onReset}
          testID="training-reset"
        >
          <PotoText variant="caption">Reset</PotoText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  speedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
