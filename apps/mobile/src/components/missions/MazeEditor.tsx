import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { GridPosition } from '@potobot/ml-engine';
import { PotoText, useTheme } from '@potobot/ui';

export type MazeTile = 'empty' | 'wall' | 'treasure' | 'trap' | 'start' | 'goal';

export interface MazeDefinition {
  gridSize: number;
  tiles: Record<string, MazeTile>;
  start: GridPosition;
  goal: GridPosition;
}

interface MazeEditorProps {
  gridSize: number;
  onSave: (maze: MazeDefinition) => void;
  testID?: string;
}

function tileKey(position: GridPosition): string {
  return `${position.x},${position.y}`;
}

function samePosition(left: GridPosition, right: GridPosition): boolean {
  return left.x === right.x && left.y === right.y;
}

function tileLabel(tile: MazeTile): string {
  if (tile === 'wall') return '#';
  if (tile === 'treasure') return '$';
  if (tile === 'trap') return '!';
  if (tile === 'start') return 'S';
  if (tile === 'goal') return 'G';
  return '.';
}

const MODES: MazeTile[] = ['wall', 'treasure', 'trap', 'start', 'goal', 'empty'];

export function MazeEditor({ gridSize, onSave, testID }: MazeEditorProps) {
  const { theme } = useTheme();
  const [mode, setMode] = useState<MazeTile>('wall');
  const [tiles, setTiles] = useState<Record<string, MazeTile>>({});
  const [start, setStart] = useState<GridPosition>({ x: 0, y: 0 });
  const [goal, setGoal] = useState<GridPosition>({ x: gridSize - 1, y: gridSize - 1 });

  const cells: GridPosition[] = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      cells.push({ x, y });
    }
  }

  const applyMode = (position: GridPosition) => {
    const key = tileKey(position);

    if (mode === 'start') {
      setStart(position);
      return;
    }

    if (mode === 'goal') {
      setGoal(position);
      return;
    }

    if (mode === 'empty') {
      setTiles((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
      return;
    }

    setTiles((previous) => ({
      ...previous,
      [key]: mode,
    }));
  };

  return (
    <View style={styles.container} testID={testID ?? 'maze-editor'}>
      <PotoText variant="h3">Editeur de labyrinthe</PotoText>

      <View style={styles.modeRow}>
        {MODES.map((entry) => (
          <Pressable
            key={entry}
            style={[
              styles.modeButton,
              {
                borderColor: mode === entry ? theme.colors.primary : theme.colors.textMuted,
              },
            ]}
            onPress={() => setMode(entry)}
            testID={`maze-mode-${entry}`}
          >
            <PotoText variant="caption">{entry}</PotoText>
          </Pressable>
        ))}
      </View>

      <View style={[styles.grid, { borderColor: theme.colors.primary }]}>
        {cells.map((cell) => {
          const key = tileKey(cell);
          const tile = samePosition(cell, start)
            ? 'start'
            : samePosition(cell, goal)
              ? 'goal'
              : (tiles[key] ?? 'empty');

          return (
            <Pressable
              key={key}
              style={[
                styles.cell,
                {
                  borderColor: theme.colors.textMuted,
                  backgroundColor:
                    tile === 'wall'
                      ? 'rgba(15,23,42,0.25)'
                      : tile === 'treasure'
                        ? 'rgba(22,163,74,0.22)'
                        : tile === 'trap'
                          ? 'rgba(220,38,38,0.22)'
                          : tile === 'start'
                            ? 'rgba(245,158,11,0.2)'
                            : tile === 'goal'
                              ? 'rgba(59,130,246,0.2)'
                              : 'rgba(148,163,184,0.08)',
                },
              ]}
              onPress={() => applyMode(cell)}
              testID={`maze-cell-${cell.x}-${cell.y}`}
            >
              <PotoText variant="caption" testID={`maze-tile-${cell.x}-${cell.y}`}>
                {tileLabel(tile)}
              </PotoText>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={[styles.saveButton, { borderColor: theme.colors.success }]}
        onPress={() =>
          onSave({
            gridSize,
            tiles,
            start,
            goal,
          })
        }
        testID="maze-save"
      >
        <PotoText variant="caption">Sauvegarder le labyrinthe</PotoText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modeButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  grid: {
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
  },
  cell: {
    width: 34,
    height: 34,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
});
