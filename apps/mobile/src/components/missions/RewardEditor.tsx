import { Pressable, StyleSheet, View } from 'react-native';
import type { GridPosition } from '@potobot/ml-engine';
import { PotoText, useTheme } from '@potobot/ui';

interface RewardEditorProps {
  selectedCell: GridPosition;
  value: number;
  onChange: (value: number) => void;
  onApply: (position: GridPosition, value: number) => void;
  testID?: string;
}

function clampReward(value: number): number {
  if (value < -10) return -10;
  if (value > 10) return 10;
  return value;
}

export function RewardEditor({
  selectedCell,
  value,
  onChange,
  onApply,
  testID,
}: RewardEditorProps) {
  const { theme } = useTheme();
  const safeValue = clampReward(value);
  const valueColor =
    safeValue > 0
      ? theme.colors.success
      : safeValue < 0
        ? theme.colors.alert
        : theme.colors.textMuted;

  return (
    <View style={styles.container} testID={testID ?? 'reward-editor'}>
      <PotoText variant="h3">Editeur de recompenses</PotoText>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        Case selectionnee: ({selectedCell.x}, {selectedCell.y})
      </PotoText>
      <PotoText variant="body" color={valueColor} testID="reward-editor-value">
        Valeur: {safeValue}
      </PotoText>

      <View style={styles.actions}>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.alert }]}
          onPress={() => onChange(clampReward(safeValue - 1))}
          testID="reward-editor-decrease"
        >
          <PotoText variant="caption">-1</PotoText>
        </Pressable>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.success }]}
          onPress={() => onChange(clampReward(safeValue + 1))}
          testID="reward-editor-increase"
        >
          <PotoText variant="caption">+1</PotoText>
        </Pressable>
        <Pressable
          style={[styles.button, { borderColor: theme.colors.primary }]}
          onPress={() => onApply(selectedCell, safeValue)}
          testID="reward-editor-apply"
        >
          <PotoText variant="caption">Appliquer</PotoText>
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
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
