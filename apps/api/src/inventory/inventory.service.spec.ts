import { Test, TestingModule } from '@nestjs/testing';
import { InventoryService } from './inventory.service';
import { PrismaService } from '../database/prisma.service';

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
  },
  profile: {
    upsert: jest.fn(),
  },
};

function buildUser(overrides?: Partial<Record<string, unknown>>) {
  return {
    id: 'user-1',
    level: 5,
    streakDays: 2,
    profile: {
      potobotHatId: null,
      potobotGlassesId: null,
      potobotAntennaId: null,
      potobotColorHex: '#7C3AED',
      potobotExpressionId: null,
      potobotDanceId: null,
      potobotBackgroundId: null,
    },
    achievements: [],
    progressions: [
      { galaxyId: 1, planetId: 11, missionId: 1, status: 'completed' },
      { galaxyId: 1, planetId: 11, missionId: 2, status: 'completed' },
      { galaxyId: 1, planetId: 11, missionId: 3, status: 'completed' },
      { galaxyId: 1, planetId: 11, missionId: 4, status: 'completed' },
    ],
    ...overrides,
  };
}

describe('InventoryService', () => {
  let service: InventoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InventoryService, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    service = module.get<InventoryService>(InventoryService);
    jest.clearAllMocks();
  });

  // T-8.26 L'inventaire charge les items debloques depuis l'API
  it('T-8.26 getInventory retourne les items debloques', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(buildUser());
    const result = await service.getInventory('user-1');
    const hatCap = result.items.find((item) => item.id === 'hat-cap');
    expect(hatCap?.unlocked).toBe(true);
  });

  // T-8.27 Un item verrouille affiche sa condition de deblocage
  it('T-8.27 un item verrouille expose sa condition', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(buildUser());
    const result = await service.getInventory('user-1');
    const locked = result.items.find((item) => item.id === 'hat-royal');
    expect(locked?.unlocked).toBe(false);
    expect(locked?.unlockCondition).toContain('mission');
  });

  // T-8.31 La sauvegarde persiste l'equipement choisi
  it("T-8.31 equipItem persiste l'equipement", async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(buildUser());
    mockPrismaService.profile.upsert.mockResolvedValue({
      potobotHatId: 'hat-cap',
      potobotGlassesId: null,
      potobotAntennaId: null,
      potobotColorHex: '#7C3AED',
      potobotExpressionId: null,
      potobotDanceId: null,
      potobotBackgroundId: null,
    });

    const result = await service.equipItem('user-1', 'hat-cap');
    expect(result.equipped.hat).toBe('hat-cap');
    expect(mockPrismaService.profile.upsert).toHaveBeenCalledTimes(1);
  });

  // T-8.32 Completer une mission debloque les items correspondants
  it('T-8.32 mission completee debloque item associe', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(
      buildUser({
        progressions: [{ galaxyId: 1, planetId: 14, missionId: 2, status: 'completed' }],
      }),
    );

    const result = await service.getInventory('user-1');
    const unlocked = result.items.find((item) => item.id === 'hat-royal');
    expect(unlocked?.unlocked).toBe(true);
  });

  // T-8.33 Les items rares ont un effet visuel de rarete (bordure doree, brillance)
  it('T-8.33 les items non communs exposent rarityEffect glow', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(buildUser());
    const result = await service.getInventory('user-1');
    const rareItem = result.items.find((item) => item.rarity !== 'common');
    expect(rareItem?.rarityEffect).toBe('glow');
  });
});
