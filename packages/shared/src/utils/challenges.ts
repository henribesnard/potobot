import { skillTree } from '../data/skill-tree';
import type { WeeklyChallenge } from '../types';

function mondayUtc(date: Date): Date {
  const day = date.getUTCDay(); // 0 = Sunday
  const delta = day === 0 ? -6 : 1 - day;
  const monday = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + delta, 0, 0, 0, 0),
  );
  return monday;
}

export function weekKeyFromDate(date: Date): string {
  const monday = mondayUtc(date);
  const year = monday.getUTCFullYear();
  const month = String(monday.getUTCMonth() + 1).padStart(2, '0');
  const day = String(monday.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function hashText(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function generateWeeklyChallenge(date: Date, masteredSkillIds: string[]): WeeklyChallenge {
  const weekKey = weekKeyFromDate(date);
  const defaultSkill =
    skillTree[0] ??
    ({
      id: 'sequence',
      label: 'Sequence',
      galaxyId: 1,
      planetId: 11,
      prereqs: [],
    } as const);

  const filtered = skillTree.filter((node) => masteredSkillIds.includes(node.id));
  const availableSkills = filtered.length > 0 ? filtered : [defaultSkill];

  const selected = availableSkills[hashText(weekKey) % availableSkills.length] ?? defaultSkill;

  return {
    id: `challenge-${weekKey}`,
    weekKey,
    title: `Defi Flash: ${selected.label}`,
    description: `Une mission courte de 5 minutes pour renforcer ${selected.label}.`,
    skillId: selected.id,
    durationMinutes: 5,
    participationXp: 20,
    completionXp: 50,
    perfectXp: 100,
  };
}
