import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface ExecutionVisualizerProps {
  blocks: string[];
  currentIndex: number;
  onStepChange: (nextIndex: number) => void;
  testID?: string;
}

export function ExecutionVisualizer({
  blocks,
  currentIndex,
  onStepChange,
  testID,
}: ExecutionVisualizerProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container} testID={testID ?? 'execution-visualizer'}>
      <View style={styles.blockList}>
        {blocks.map((block, index) => (
          <View
            key={`${block}-${index}`}
            style={[
              styles.blockRow,
              {
                borderColor: index === currentIndex ? theme.colors.warning : theme.colors.textMuted,
                backgroundColor:
                  index === currentIndex ? 'rgba(245,158,11,0.22)' : 'rgba(148,163,184,0.08)',
              },
            ]}
            testID={`execution-block-${index}`}
          >
            <PotoText variant="caption">
              {index + 1}. {block}
            </PotoText>
          </View>
        ))}
      </View>

      <View style={styles.controls}>
        <Pressable
          onPress={() => onStepChange(Math.max(0, currentIndex - 1))}
          testID="execution-prev-step"
          style={styles.button}
        >
          <PotoText variant="caption">Precedent</PotoText>
        </Pressable>
        <Pressable
          onPress={() => onStepChange(Math.min(blocks.length - 1, currentIndex + 1))}
          testID="execution-next-step"
          style={styles.button}
        >
          <PotoText variant="caption">Suivant</PotoText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  blockList: {
    gap: 6,
  },
  blockRow: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  controls: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
});
