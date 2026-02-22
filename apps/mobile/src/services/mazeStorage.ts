import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MazeDefinition } from '../components/missions';
import { STORAGE_KEYS } from '../constants/storage';

function parseMazes(raw: string | null): Record<string, MazeDefinition> {
  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw) as Record<string, MazeDefinition>;
  } catch {
    return {};
  }
}

export async function saveMaze(id: string, maze: MazeDefinition): Promise<void> {
  const current = await AsyncStorage.getItem(STORAGE_KEYS.rlMazeCache);
  const map = parseMazes(current);
  map[id] = maze;
  await AsyncStorage.setItem(STORAGE_KEYS.rlMazeCache, JSON.stringify(map));
}

export async function loadMaze(id: string): Promise<MazeDefinition | null> {
  const current = await AsyncStorage.getItem(STORAGE_KEYS.rlMazeCache);
  const map = parseMazes(current);
  return map[id] ?? null;
}

export async function listMazes(): Promise<Record<string, MazeDefinition>> {
  const current = await AsyncStorage.getItem(STORAGE_KEYS.rlMazeCache);
  return parseMazes(current);
}
