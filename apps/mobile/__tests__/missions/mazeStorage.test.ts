import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadMaze, saveMaze } from '../../src/services/mazeStorage';

describe('maze storage service', () => {
  beforeEach(() => {
    const memory = new Map<string, string>();

    (AsyncStorage.getItem as jest.Mock).mockImplementation(
      async (key: string) => memory.get(key) ?? null,
    );
    (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key: string, value: string) => {
      memory.set(key, value);
    });
  });

  // T-7.57 Les labyrinthes personnalises sont sauvegardes
  it('T-7.57 sauvegarde et recharge un labyrinthe personnalise', async () => {
    const maze = {
      gridSize: 5,
      tiles: {
        '1,1': 'wall',
        '2,3': 'treasure',
      },
      start: { x: 0, y: 0 },
      goal: { x: 4, y: 4 },
    } as const;

    await saveMaze('maze-alpha', maze);
    const loaded = await loadMaze('maze-alpha');

    expect(loaded).not.toBeNull();
    expect(loaded?.gridSize).toBe(5);
    expect(loaded?.tiles['1,1']).toBe('wall');
    expect(loaded?.tiles['2,3']).toBe('treasure');
  });
});
