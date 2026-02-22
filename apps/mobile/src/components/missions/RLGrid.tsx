import { Pressable, StyleSheet, View } from 'react-native';
import type { GridPosition, RewardMap } from '@potobot/ml-engine';
import { PotoText, useTheme } from '@potobot/ui';

interface RLGridProps {
  gridSize: number;
  botPosition: GridPosition;
  rewards: RewardMap;
  path: GridPosition[];
  onCellPress?: (position: GridPosition) => void;
  testID?: string;
}

function samePosition(left: GridPosition, right: GridPosition): boolean {
  return left.x === right.x && left.y === right.y;
}

function rewardKey(position: GridPosition): string {
  return `${position.x},${position.y}`;
}

export function RLGrid({ gridSize, botPosition, rewards, path, onCellPress, testID }: RLGridProps) {
  const { theme } = useTheme();
  const cells: GridPosition[] = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      cells.push({ x, y });
    }
  }

  return (
    <View style={styles.container} testID={testID ?? 'rl-grid'}>
      <PotoText variant="h3">Grille RL</PotoText>
      <View style={[styles.grid, { borderColor: theme.colors.primary }]}>
        {cells.map((cell) => {
          const key = rewardKey(cell);
          const reward = rewards[key] ?? 0;
          const isBot = samePosition(cell, botPosition);
          const inPath = path.some((step) => samePosition(step, cell));

          return (
            <Pressable
              key={key}
              style={[
                styles.cell,
                {
                  borderColor: inPath ? theme.colors.warning : theme.colors.textMuted,
                  backgroundColor:
                    reward > 0
                      ? 'rgba(22,163,74,0.18)'
                      : reward < 0
                        ? 'rgba(220,38,38,0.18)'
                        : 'rgba(148,163,184,0.08)',
                },
              ]}
              onPress={() => onCellPress?.(cell)}
              testID={`rl-grid-cell-${cell.x}-${cell.y}`}
            >
              {inPath ? (
                <View style={styles.pathDot} testID={`rl-grid-path-${cell.x}-${cell.y}`} />
              ) : null}
              {reward > 0 ? (
                <PotoText variant="caption" testID={`rl-grid-reward-${cell.x}-${cell.y}`}>
                  +{reward}
                </PotoText>
              ) : null}
              {reward < 0 ? (
                <PotoText variant="caption" testID={`rl-grid-penalty-${cell.x}-${cell.y}`}>
                  {reward}
                </PotoText>
              ) : null}
              {isBot ? (
                <PotoText variant="caption" testID={`rl-grid-bot-${cell.x}-${cell.y}`}>
                  B
                </PotoText>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        Position PotoBot: ({botPosition.x}, {botPosition.y})
      </PotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  grid: {
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
  },
  cell: {
    width: 36,
    height: 36,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
    top: 3,
    right: 3,
  },
});
