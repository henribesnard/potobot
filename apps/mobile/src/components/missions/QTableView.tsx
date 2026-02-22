import { StyleSheet, View } from 'react-native';
import type { QTableVisualization } from '@potobot/ml-engine';
import { PotoText, useTheme } from '@potobot/ui';

interface QTableViewProps {
  qTable: QTableVisualization;
  testID?: string;
}

function actionArrow(action: 'up' | 'down' | 'left' | 'right'): string {
  if (action === 'up') return '^';
  if (action === 'down') return 'v';
  if (action === 'left') return '<';
  return '>';
}

export function QTableView({ qTable, testID }: QTableViewProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container} testID={testID ?? 'qtable-view'}>
      <PotoText variant="h3">Q-Table</PotoText>
      <View style={styles.grid}>
        {qTable.cells.map((cell) => (
          <View
            key={`${cell.position.x},${cell.position.y}`}
            style={[styles.cell, { borderColor: theme.colors.secondary }]}
            testID={`qtable-cell-${cell.position.x}-${cell.position.y}`}
          >
            <PotoText
              variant="caption"
              testID={`qtable-arrow-${cell.position.x}-${cell.position.y}`}
            >
              {actionArrow(cell.bestAction)}
            </PotoText>
            <PotoText variant="caption" color={theme.colors.textMuted}>
              {Math.round(cell.values[cell.bestAction] * 10) / 10}
            </PotoText>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cell: {
    borderWidth: 1,
    borderRadius: 8,
    width: 66,
    paddingHorizontal: 6,
    paddingVertical: 4,
    alignItems: 'center',
  },
});
