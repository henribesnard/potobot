import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface SequenceTimelineProps {
  sequence: string[];
  onChange: (sequence: string[]) => void;
  testID?: string;
}

export function SequenceTimeline({ sequence, onChange, testID }: SequenceTimelineProps) {
  const { theme } = useTheme();

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sequence.length) {
      return;
    }

    const next = [...sequence];
    const current = next[index];
    if (!current) return;
    next[index] = next[nextIndex] ?? current;
    next[nextIndex] = current;
    onChange(next);
  };

  return (
    <View style={styles.container} testID={testID ?? 'sequence-timeline'}>
      {sequence.map((item, index) => (
        <View
          key={`${item}-${index}`}
          style={[styles.row, { borderColor: theme.colors.primary }]}
          testID={`timeline-item-${index}`}
        >
          <PotoText variant="body">{item}</PotoText>
          <View style={styles.buttons}>
            <Pressable
              onPress={() => moveItem(index, -1)}
              testID={`timeline-move-up-${index}`}
              style={styles.button}
            >
              <PotoText variant="caption">Up</PotoText>
            </Pressable>
            <Pressable
              onPress={() => moveItem(index, 1)}
              testID={`timeline-move-down-${index}`}
              style={styles.button}
            >
              <PotoText variant="caption">Down</PotoText>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: 6,
  },
  button: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
