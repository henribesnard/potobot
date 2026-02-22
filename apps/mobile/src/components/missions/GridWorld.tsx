import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import type { GridDirection, GridPoint } from './types';

interface GridWorldProps {
  width: number;
  height: number;
  start: GridPoint;
  goal: GridPoint;
  obstacles: GridPoint[];
  path: GridDirection[];
  onChangePath: (path: GridDirection[]) => void;
  testID?: string;
}

function samePoint(left: GridPoint, right: GridPoint): boolean {
  return left.x === right.x && left.y === right.y;
}

function nextPosition(position: GridPoint, direction: GridDirection): GridPoint {
  if (direction === 'up') return { x: position.x, y: position.y - 1 };
  if (direction === 'down') return { x: position.x, y: position.y + 1 };
  if (direction === 'left') return { x: position.x - 1, y: position.y };
  return { x: position.x + 1, y: position.y };
}

export function resolveGridState(params: {
  width: number;
  height: number;
  start: GridPoint;
  obstacles: GridPoint[];
  path: GridDirection[];
}): { position: GridPoint; collision: boolean; outOfBounds: boolean } {
  const { width, height, start, obstacles, path } = params;
  let position = { ...start };
  let collision = false;
  let outOfBounds = false;

  for (const direction of path) {
    const next = nextPosition(position, direction);
    if (next.x < 0 || next.y < 0 || next.x >= width || next.y >= height) {
      outOfBounds = true;
      break;
    }

    if (obstacles.some((obstacle) => samePoint(obstacle, next))) {
      collision = true;
      break;
    }

    position = next;
  }

  return { position, collision, outOfBounds };
}

export function GridWorld({
  width,
  height,
  start,
  goal,
  obstacles,
  path,
  onChangePath,
  testID,
}: GridWorldProps) {
  const { theme } = useTheme();
  const state = useMemo(
    () => resolveGridState({ width, height, start, obstacles, path }),
    [height, obstacles, path, start, width],
  );

  const cells = useMemo(() => {
    const grid: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        grid.push({ x, y });
      }
    }
    return grid;
  }, [height, width]);

  const appendMove = (direction: GridDirection) => {
    onChangePath([...path, direction]);
  };

  return (
    <View testID={testID ?? 'grid-world'} style={styles.container}>
      <View style={[styles.grid, { borderColor: theme.colors.primary }]}>
        {cells.map((cell) => {
          const isObstacle = obstacles.some((obstacle) => samePoint(obstacle, cell));
          const isStart = samePoint(start, cell);
          const isGoal = samePoint(goal, cell);
          const isRobot = samePoint(state.position, cell);

          return (
            <View
              key={`${cell.x}-${cell.y}`}
              style={[
                styles.cell,
                {
                  borderColor: theme.colors.textMuted,
                  backgroundColor: isObstacle
                    ? 'rgba(234,88,12,0.35)'
                    : isGoal
                      ? 'rgba(22,163,74,0.35)'
                      : isStart
                        ? 'rgba(245,158,11,0.35)'
                        : 'transparent',
                },
              ]}
              testID={
                isObstacle ? `grid-obstacle-${cell.x}-${cell.y}` : `grid-cell-${cell.x}-${cell.y}`
              }
            >
              {isRobot ? <PotoText variant="caption">B</PotoText> : null}
            </View>
          );
        })}
      </View>

      <PotoText variant="caption" testID="grid-position">
        x:{state.position.x} y:{state.position.y}
      </PotoText>
      {state.collision ? (
        <PotoText variant="caption" color={theme.colors.alert} testID="grid-collision">
          Collision detectee
        </PotoText>
      ) : null}
      {state.outOfBounds ? (
        <PotoText variant="caption" color={theme.colors.warning} testID="grid-out-of-bounds">
          Sortie de grille
        </PotoText>
      ) : null}

      <View style={styles.controls}>
        <Pressable
          onPress={() => appendMove('up')}
          testID="grid-move-up"
          style={styles.controlButton}
        >
          <PotoText variant="caption">Haut</PotoText>
        </Pressable>
        <Pressable
          onPress={() => appendMove('left')}
          testID="grid-move-left"
          style={styles.controlButton}
        >
          <PotoText variant="caption">Gauche</PotoText>
        </Pressable>
        <Pressable
          onPress={() => appendMove('right')}
          testID="grid-move-right"
          style={styles.controlButton}
        >
          <PotoText variant="caption">Droite</PotoText>
        </Pressable>
        <Pressable
          onPress={() => appendMove('down')}
          testID="grid-move-down"
          style={styles.controlButton}
        >
          <PotoText variant="caption">Bas</PotoText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  grid: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: 28,
    height: 28,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  controlButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
});
