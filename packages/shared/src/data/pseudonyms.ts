import type { PseudonymCategory, PseudonymItem } from '../types';

export const pseudonymsByCategory: Record<PseudonymCategory, PseudonymItem[]> = {
  animals: [
    { id: 'a-1', label: 'Chaton Flash', category: 'animals', avatar: 'cat' },
    { id: 'a-2', label: 'Panda Turbo', category: 'animals', avatar: 'panda' },
    { id: 'a-3', label: 'Lama Nova', category: 'animals', avatar: 'llama' },
    { id: 'a-4', label: 'Koala Pixel', category: 'animals', avatar: 'koala' },
    { id: 'a-5', label: 'Tigre Zigzag', category: 'animals', avatar: 'tiger' },
    { id: 'a-6', label: 'Renard Pop', category: 'animals', avatar: 'fox' },
    { id: 'a-7', label: 'Pingouin Rocket', category: 'animals', avatar: 'penguin' },
    { id: 'a-8', label: 'Dauphin Code', category: 'animals', avatar: 'dolphin' },
    { id: 'a-9', label: 'Loutre Spark', category: 'animals', avatar: 'otter' },
    { id: 'a-10', label: 'Licorne Bit', category: 'animals', avatar: 'unicorn' },
  ],
  planets: [
    { id: 'p-1', label: 'Mars Meteor', category: 'planets', avatar: 'mars' },
    { id: 'p-2', label: 'Venus Comete', category: 'planets', avatar: 'venus' },
    { id: 'p-3', label: 'Neptune Pop', category: 'planets', avatar: 'neptune' },
    { id: 'p-4', label: 'Pluton Pixel', category: 'planets', avatar: 'pluto' },
    { id: 'p-5', label: 'Saturne Loop', category: 'planets', avatar: 'saturn' },
    { id: 'p-6', label: 'Jupiter Joy', category: 'planets', avatar: 'jupiter' },
    { id: 'p-7', label: 'Lune Logic', category: 'planets', avatar: 'moon' },
    { id: 'p-8', label: 'Orion Wave', category: 'planets', avatar: 'orion' },
    { id: 'p-9', label: 'Cosmo Byte', category: 'planets', avatar: 'cosmo' },
    { id: 'p-10', label: 'Nova Orbit', category: 'planets', avatar: 'nova' },
  ],
  superheroes: [
    { id: 's-1', label: 'Captain Script', category: 'superheroes', avatar: 'cape' },
    { id: 's-2', label: 'Miss Bugfix', category: 'superheroes', avatar: 'mask' },
    { id: 's-3', label: 'Mega Algo', category: 'superheroes', avatar: 'bolt' },
    { id: 's-4', label: 'Docteur Data', category: 'superheroes', avatar: 'lab' },
    { id: 's-5', label: 'Ninja Compile', category: 'superheroes', avatar: 'ninja' },
    { id: 's-6', label: 'Heroine Cache', category: 'superheroes', avatar: 'shield' },
    { id: 's-7', label: 'Mister Syntax', category: 'superheroes', avatar: 'glasses' },
    { id: 's-8', label: 'Captain Prompt', category: 'superheroes', avatar: 'star' },
    { id: 's-9', label: 'Power Commit', category: 'superheroes', avatar: 'rocket' },
    { id: 's-10', label: 'Super Regex', category: 'superheroes', avatar: 'zap' },
  ],
  candies: [
    { id: 'c-1', label: 'Bonbon Byte', category: 'candies', avatar: 'candy' },
    { id: 'c-2', label: 'Caramel Loop', category: 'candies', avatar: 'caramel' },
    { id: 'c-3', label: 'Nougat Pixel', category: 'candies', avatar: 'nougat' },
    { id: 'c-4', label: 'Dragibus AI', category: 'candies', avatar: 'gumdrop' },
    { id: 'c-5', label: 'Sucette Pop', category: 'candies', avatar: 'lollipop' },
    { id: 'c-6', label: 'Moka Spark', category: 'candies', avatar: 'bean' },
    { id: 'c-7', label: 'Praline Bot', category: 'candies', avatar: 'praline' },
    { id: 'c-8', label: 'Bubble Code', category: 'candies', avatar: 'bubble' },
    { id: 'c-9', label: 'Cookie Flux', category: 'candies', avatar: 'cookie' },
    { id: 'c-10', label: 'Choco Nova', category: 'candies', avatar: 'choco' },
  ],
};

export const pseudonyms = Object.values(pseudonymsByCategory).flat();
