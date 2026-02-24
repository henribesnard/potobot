import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  curriculum,
  getUnlockedInventoryItems,
  inventoryItems,
  type InventoryItem,
  type InventoryProgressSnapshot,
} from '@potobot/shared';
import { PrismaService } from '../database/prisma.service';

type ProgressionRecord = {
  galaxyId: number;
  planetId: number;
  missionId: number;
  status: string;
};

const colorByItemId: Record<string, string> = {
  'color-cobalt': '#3B82F6',
  'color-lime': '#84CC16',
  'color-sun': '#F59E0B',
  'color-coral': '#FB7185',
  'color-mint': '#2DD4BF',
  'color-ocean': '#0EA5E9',
  'color-space': '#6366F1',
  'color-voltage': '#22C55E',
  'color-ruby': '#EF4444',
  'color-emerald': '#10B981',
  'color-obsidian': '#111827',
  'color-prismatic': '#A855F7',
};

function getMissionTypeKeySet() {
  const missionKeys = new Set<string>();
  const projectKeys = new Set<string>();

  for (const galaxy of curriculum) {
    for (const planet of galaxy.planets) {
      for (const mission of planet.missions) {
        const key = `${galaxy.id}-${planet.id}-${mission.id}`;
        if (mission.type === 'project') {
          projectKeys.add(key);
        } else {
          missionKeys.add(key);
        }
      }
    }
  }

  return { missionKeys, projectKeys };
}

const missionTypeKeys = getMissionTypeKeySet();

function progressionKeys(progressions: ProgressionRecord[]) {
  const completed = progressions
    .filter((progression) => progression.status === 'completed')
    .map(
      (progression) => `${progression.galaxyId}-${progression.planetId}-${progression.missionId}`,
    );

  const completedSet = new Set(completed);
  const completedMissions = completed.filter((key) => missionTypeKeys.missionKeys.has(key));
  const completedProjects = completed.filter((key) => missionTypeKeys.projectKeys.has(key));

  const completedPlanets: string[] = [];
  const completedGalaxies: number[] = [];

  for (const galaxy of curriculum) {
    let galaxyCompleted = true;

    for (const planet of galaxy.planets) {
      const allPlanetKeys = planet.missions.map(
        (mission) => `${galaxy.id}-${planet.id}-${mission.id}`,
      );
      const planetComplete = allPlanetKeys.every((key) => completedSet.has(key));
      if (planetComplete) {
        completedPlanets.push(`${galaxy.id}-${planet.id}`);
      } else {
        galaxyCompleted = false;
      }
    }

    if (galaxyCompleted) {
      completedGalaxies.push(galaxy.id);
    }
  }

  return {
    completedMissions,
    completedProjects,
    completedPlanets,
    completedGalaxies,
  };
}

function unlockConditionLabel(item: InventoryItem): string {
  const [kind, value] = item.unlockedBy.split(':');
  switch (kind) {
    case 'mission':
      return `Completer la mission ${value}`;
    case 'planet':
      return `Completer la planete ${value}`;
    case 'galaxy':
      return `Completer la galaxie ${value}`;
    case 'level':
      return `Atteindre le niveau ${value}`;
    case 'streak':
      return `Atteindre un streak de ${value} jours`;
    case 'achievement':
      return `Debloquer l achievement ${value}`;
    case 'missions':
      return `Completer ${value} missions`;
    case 'project':
      return `Completer le projet ${value}`;
    default:
      return item.unlockedBy;
  }
}

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  private async loadSnapshot(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        progressions: true,
        achievements: { include: { achievement: true } },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouve');
    }

    const { completedMissions, completedProjects, completedPlanets, completedGalaxies } =
      progressionKeys(user.progressions);

    const snapshot: InventoryProgressSnapshot = {
      level: user.level,
      streakDays: user.streakDays,
      completedMissions: completedMissions.length,
      completedPlanets,
      completedGalaxies,
      completedMissionKeys: completedMissions,
      completedProjectKeys: completedProjects,
      unlockedAchievements: user.achievements.map((entry) => entry.achievement.code),
    };

    return { user, snapshot };
  }

  async getInventory(userId: string) {
    const { user, snapshot } = await this.loadSnapshot(userId);
    const unlockedSet = new Set(getUnlockedInventoryItems(snapshot).map((item) => item.id));

    return {
      items: inventoryItems.map((item) => ({
        ...item,
        unlocked: unlockedSet.has(item.id),
        unlockCondition: unlockConditionLabel(item),
        rarityEffect: item.rarity === 'common' ? 'none' : 'glow',
      })),
      equipped: {
        hat: user.profile?.potobotHatId ?? null,
        glasses: user.profile?.potobotGlassesId ?? null,
        antenna: user.profile?.potobotAntennaId ?? null,
        color: user.profile?.potobotColorHex ?? '#7C3AED',
        expression: user.profile?.potobotExpressionId ?? null,
        dance: user.profile?.potobotDanceId ?? null,
        background: user.profile?.potobotBackgroundId ?? null,
      },
    };
  }

  async equipItem(userId: string, itemId: string) {
    const inventory = await this.getInventory(userId);
    const item = inventory.items.find((candidate) => candidate.id === itemId);
    if (!item) {
      throw new NotFoundException('Item introuvable');
    }
    if (!item.unlocked) {
      throw new ForbiddenException('Item verrouille');
    }

    const profilePatch: Record<string, string | null> = {};

    switch (item.type) {
      case 'hat':
        profilePatch.potobotHatId = item.id;
        break;
      case 'glasses':
        profilePatch.potobotGlassesId = item.id;
        break;
      case 'antenna':
        profilePatch.potobotAntennaId = item.id;
        break;
      case 'color':
        profilePatch.potobotColorHex = colorByItemId[item.id] ?? '#7C3AED';
        break;
      case 'expression':
        profilePatch.potobotExpressionId = item.id;
        break;
      case 'dance':
        profilePatch.potobotDanceId = item.id;
        break;
      case 'background':
        profilePatch.potobotBackgroundId = item.id;
        break;
      default:
        break;
    }

    const profile = await this.prisma.profile.upsert({
      where: { userId },
      update: profilePatch,
      create: {
        userId,
        ...profilePatch,
      },
    });

    return {
      message: 'Equipement mis a jour',
      equipped: {
        hat: profile.potobotHatId ?? null,
        glasses: profile.potobotGlassesId ?? null,
        antenna: profile.potobotAntennaId ?? null,
        color: profile.potobotColorHex ?? '#7C3AED',
        expression: profile.potobotExpressionId ?? null,
        dance: profile.potobotDanceId ?? null,
        background: profile.potobotBackgroundId ?? null,
      },
    };
  }
}
