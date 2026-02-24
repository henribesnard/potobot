import { inventoryItems } from '../data/inventory-items';
import type { InventoryItem } from '../types';

export interface InventoryProgressSnapshot {
  level: number;
  streakDays: number;
  completedMissions: number;
  completedPlanets: string[];
  completedGalaxies: number[];
  completedMissionKeys: string[];
  completedProjectKeys: string[];
  unlockedAchievements: string[];
}

function parseRequirement(requirement: string): { kind: string; value: string } {
  const [kind, value] = requirement.split(':');
  return { kind: kind ?? '', value: value ?? '' };
}

export function isInventoryItemUnlocked(
  item: InventoryItem,
  snapshot: InventoryProgressSnapshot,
): boolean {
  const { kind, value } = parseRequirement(item.unlockedBy);

  switch (kind) {
    case 'mission':
      return snapshot.completedMissionKeys.includes(value);
    case 'planet':
      return snapshot.completedPlanets.includes(value);
    case 'galaxy':
      return snapshot.completedGalaxies.includes(Number(value));
    case 'level':
      return snapshot.level >= Number(value);
    case 'streak':
      return snapshot.streakDays >= Number(value);
    case 'achievement':
      return snapshot.unlockedAchievements.includes(value);
    case 'missions':
      return snapshot.completedMissions >= Number(value);
    case 'project':
      return snapshot.completedProjectKeys.includes(value);
    default:
      return false;
  }
}

export function getUnlockedInventoryItems(snapshot: InventoryProgressSnapshot): InventoryItem[] {
  return inventoryItems.filter((item) => isInventoryItemUnlocked(item, snapshot));
}
