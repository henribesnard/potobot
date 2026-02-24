import type { SkillNode } from '../types';

export const skillTree: SkillNode[] = [
  { id: 'sequence', label: 'Sequence', galaxyId: 1, planetId: 11, prereqs: [] },
  { id: 'condition', label: 'Condition', galaxyId: 1, planetId: 12, prereqs: ['sequence'] },
  { id: 'loop', label: 'Boucle', galaxyId: 1, planetId: 13, prereqs: ['sequence'] },
  { id: 'variable', label: 'Variable', galaxyId: 1, planetId: 14, prereqs: ['condition', 'loop'] },
  { id: 'data', label: 'Donnees', galaxyId: 2, planetId: 21, prereqs: ['variable'] },
  { id: 'recognition', label: 'Reconnaissance', galaxyId: 2, planetId: 22, prereqs: ['data'] },
  { id: 'training', label: 'Entrainement', galaxyId: 2, planetId: 23, prereqs: ['recognition'] },
  { id: 'reward', label: 'Recompense', galaxyId: 3, planetId: 31, prereqs: ['training'] },
  { id: 'strategy', label: 'Strategie', galaxyId: 3, planetId: 32, prereqs: ['reward'] },
  { id: 'ethics', label: 'Ethique', galaxyId: 3, planetId: 33, prereqs: ['strategy'] },
];
