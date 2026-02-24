import type { InventoryItem, InventoryItemType, ItemRarity } from '../types';

interface InventorySeed {
  id: string;
  name: string;
  rarity: ItemRarity;
  unlockedBy: string;
}

function buildItems(type: InventoryItemType, seeds: InventorySeed[]): InventoryItem[] {
  return seeds.map((seed) => ({
    id: seed.id,
    type,
    name: seed.name,
    rarity: seed.rarity,
    unlockedBy: seed.unlockedBy,
    previewUrl: `/inventory/${type}/${seed.id}.png`,
  }));
}

const hats = buildItems('hat', [
  { id: 'hat-cap', name: 'Casquette', rarity: 'common', unlockedBy: 'mission:1-11-1' },
  { id: 'hat-beanie', name: 'Bonnet', rarity: 'common', unlockedBy: 'mission:1-11-2' },
  {
    id: 'hat-simple-crown',
    name: 'Couronne Simple',
    rarity: 'common',
    unlockedBy: 'mission:1-11-3',
  },
  { id: 'hat-pirate', name: 'Chapeau Pirate', rarity: 'common', unlockedBy: 'mission:1-12-1' },
  { id: 'hat-bob', name: 'Bob', rarity: 'common', unlockedBy: 'mission:1-12-2' },
  { id: 'hat-wizard', name: 'Chapeau Magicien', rarity: 'rare', unlockedBy: 'mission:1-12-3' },
  { id: 'hat-astronaut', name: 'Casque Astronaute', rarity: 'rare', unlockedBy: 'mission:1-13-1' },
  { id: 'hat-tiara', name: 'Tiare', rarity: 'rare', unlockedBy: 'mission:1-13-2' },
  { id: 'hat-chef', name: 'Chapeau Chef', rarity: 'rare', unlockedBy: 'mission:1-13-3' },
  { id: 'hat-beret', name: 'Beret', rarity: 'rare', unlockedBy: 'mission:1-14-1' },
  { id: 'hat-royal', name: 'Couronne Royale', rarity: 'epic', unlockedBy: 'mission:1-14-2' },
  { id: 'hat-ninja', name: 'Chapeau Ninja', rarity: 'epic', unlockedBy: 'mission:1-14-3' },
  { id: 'hat-knight', name: 'Heaume Chevalier', rarity: 'epic', unlockedBy: 'mission:2-21-1' },
  {
    id: 'hat-galactic',
    name: 'Couronne Galactique',
    rarity: 'legendary',
    unlockedBy: 'achievement:completiste_40',
  },
  {
    id: 'hat-einstein',
    name: 'Chapeau Einstein',
    rarity: 'legendary',
    unlockedBy: 'achievement:data_scientist_90',
  },
]);

const glasses = buildItems('glasses', [
  { id: 'glasses-round', name: 'Lunettes Rondes', rarity: 'common', unlockedBy: 'planet:1-11' },
  { id: 'glasses-square', name: 'Lunettes Carrees', rarity: 'common', unlockedBy: 'planet:1-12' },
  { id: 'glasses-sport', name: 'Lunettes Sport', rarity: 'common', unlockedBy: 'planet:1-13' },
  { id: 'glasses-pixel', name: 'Lunettes Pixel', rarity: 'common', unlockedBy: 'planet:1-14' },
  { id: 'glasses-neon', name: 'Lunettes Neon', rarity: 'rare', unlockedBy: 'planet:2-21' },
  { id: 'glasses-heart', name: 'Lunettes Coeur', rarity: 'rare', unlockedBy: 'planet:2-22' },
  { id: 'glasses-vr', name: 'Lunettes VR', rarity: 'rare', unlockedBy: 'planet:2-23' },
  { id: 'glasses-visor', name: 'Visiere', rarity: 'epic', unlockedBy: 'planet:3-31' },
  { id: 'glasses-gold', name: 'Lunettes Dorees', rarity: 'epic', unlockedBy: 'planet:3-32' },
  { id: 'glasses-prism', name: 'Lunettes Prisme', rarity: 'legendary', unlockedBy: 'planet:3-33' },
]);

const antennas = buildItems('antenna', [
  { id: 'antenna-basic', name: 'Antenne Basic', rarity: 'common', unlockedBy: 'galaxy:1' },
  { id: 'antenna-dual', name: 'Antenne Double', rarity: 'common', unlockedBy: 'galaxy:2' },
  { id: 'antenna-spiral', name: 'Antenne Spiral', rarity: 'rare', unlockedBy: 'galaxy:3' },
  { id: 'antenna-signal', name: 'Antenne Signal', rarity: 'rare', unlockedBy: 'streak:3' },
  { id: 'antenna-plasma', name: 'Antenne Plasma', rarity: 'rare', unlockedBy: 'streak:7' },
  { id: 'antenna-holo', name: 'Antenne Holo', rarity: 'epic', unlockedBy: 'streak:14' },
  { id: 'antenna-crystal', name: 'Antenne Cristal', rarity: 'epic', unlockedBy: 'streak:30' },
  {
    id: 'antenna-cosmic',
    name: 'Antenne Cosmique',
    rarity: 'legendary',
    unlockedBy: 'achievement:streak_30',
  },
]);

const colors = buildItems('color', [
  { id: 'color-cobalt', name: 'Cobalt', rarity: 'common', unlockedBy: 'level:2' },
  { id: 'color-lime', name: 'Lime', rarity: 'common', unlockedBy: 'level:3' },
  { id: 'color-sun', name: 'Soleil', rarity: 'common', unlockedBy: 'level:4' },
  { id: 'color-coral', name: 'Corail', rarity: 'common', unlockedBy: 'level:5' },
  { id: 'color-mint', name: 'Menthe', rarity: 'common', unlockedBy: 'level:6' },
  { id: 'color-ocean', name: 'Ocean', rarity: 'rare', unlockedBy: 'level:8' },
  { id: 'color-space', name: 'Espace', rarity: 'rare', unlockedBy: 'level:10' },
  { id: 'color-voltage', name: 'Voltage', rarity: 'rare', unlockedBy: 'level:12' },
  { id: 'color-ruby', name: 'Ruby', rarity: 'epic', unlockedBy: 'level:15' },
  { id: 'color-emerald', name: 'Emeraude', rarity: 'epic', unlockedBy: 'level:18' },
  { id: 'color-obsidian', name: 'Obsidienne', rarity: 'epic', unlockedBy: 'level:22' },
  { id: 'color-prismatic', name: 'Prismatique', rarity: 'legendary', unlockedBy: 'level:30' },
]);

const expressions = buildItems('expression', [
  { id: 'expression-smile', name: 'Sourire', rarity: 'common', unlockedBy: 'missions:5' },
  { id: 'expression-wink', name: 'Clin d oeil', rarity: 'common', unlockedBy: 'missions:10' },
  { id: 'expression-focused', name: 'Concentre', rarity: 'rare', unlockedBy: 'missions:15' },
  { id: 'expression-surprised', name: 'Surpris', rarity: 'rare', unlockedBy: 'missions:20' },
  { id: 'expression-proud', name: 'Fier', rarity: 'epic', unlockedBy: 'missions:30' },
  { id: 'expression-zen', name: 'Zen', rarity: 'legendary', unlockedBy: 'missions:40' },
]);

const dances = buildItems('dance', [
  { id: 'dance-bounce', name: 'Bounce', rarity: 'common', unlockedBy: 'project:1-11-4' },
  { id: 'dance-wave', name: 'Wave', rarity: 'common', unlockedBy: 'project:1-12-4' },
  { id: 'dance-moonwalk', name: 'Moonwalk', rarity: 'rare', unlockedBy: 'project:2-21-4' },
  { id: 'dance-break', name: 'Break', rarity: 'epic', unlockedBy: 'project:3-31-4' },
  {
    id: 'dance-galaxy',
    name: 'Galaxy Dance',
    rarity: 'legendary',
    unlockedBy: 'achievement:danseur_all',
  },
]);

const backgrounds = buildItems('background', [
  { id: 'background-workshop', name: 'Atelier', rarity: 'common', unlockedBy: 'galaxy:1' },
  { id: 'background-lab', name: 'Laboratoire', rarity: 'rare', unlockedBy: 'galaxy:2' },
  { id: 'background-nebula', name: 'Nebuleuse', rarity: 'legendary', unlockedBy: 'galaxy:3' },
]);

export const inventoryItems: InventoryItem[] = [
  ...hats,
  ...glasses,
  ...antennas,
  ...colors,
  ...expressions,
  ...dances,
  ...backgrounds,
];
