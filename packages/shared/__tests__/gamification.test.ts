import {
  achievements,
  calculateMissionXP,
  evaluateAchievements,
  inventoryItems,
  levelFromXP,
  levelTable,
  streakXpMultiplier,
  updateDailyStreak,
  xpForLevel,
} from '../src';

describe('Gamification utilities', () => {
  // T-8.1 calculateMissionXP(3, 0, 1) retourne le max d'XP
  it("T-8.1 calculateMissionXP(3,0,1) retourne le max d'XP", () => {
    expect(calculateMissionXP(3, 0, 1)).toBe(100);
  });

  // T-8.2 calculateMissionXP(1, 3, 1) retourne un XP reduit
  it('T-8.2 retourne un XP reduit avec peu d etoiles et beaucoup d aides', () => {
    expect(calculateMissionXP(1, 3, 1)).toBeLessThan(calculateMissionXP(3, 0, 1));
  });

  // T-8.3 calculateMissionXP(0, 0, 1) retourne 0
  it('T-8.3 retourne 0 si aucune etoile', () => {
    expect(calculateMissionXP(0, 0, 1)).toBe(0);
  });

  // T-8.4 xpForLevel(1) retourne 0
  it('T-8.4 xpForLevel(1) retourne 0', () => {
    expect(xpForLevel(1)).toBe(0);
  });

  // T-8.5 xpForLevel(2) > xpForLevel(1)
  it('T-8.5 xpForLevel est croissant', () => {
    expect(xpForLevel(2)).toBeGreaterThan(xpForLevel(1));
  });

  // T-8.6 xpForLevel(50) est le maximum
  it('T-8.6 xpForLevel(50) est le maximum', () => {
    expect(xpForLevel(50)).toBeGreaterThan(xpForLevel(49));
  });

  // T-8.7 levelFromXP(0) retourne 1
  it('T-8.7 levelFromXP(0) retourne 1', () => {
    expect(levelFromXP(0)).toBe(1);
  });

  // T-8.8 levelFromXP(xpForLevel(10)) retourne 10
  it('T-8.8 levelFromXP(xpForLevel(10)) retourne 10', () => {
    expect(levelFromXP(xpForLevel(10))).toBe(10);
  });

  // T-8.9 Les XP ne peuvent jamais etre negatifs
  it('T-8.9 les XP ne sont jamais negatifs', () => {
    expect(calculateMissionXP(-10, 99, -2)).toBeGreaterThanOrEqual(0);
    expect(levelFromXP(-900)).toBe(1);
  });

  // T-8.10 La table des 50 niveaux a des titres uniques
  it('T-8.10 la table des 50 niveaux a des titres uniques', () => {
    expect(levelTable).toHaveLength(50);
    const titles = levelTable.map((level) => level.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  // T-8.11 Jouer aujourd'hui incremente le streak
  it("T-8.11 jouer aujourd'hui incremente le streak", () => {
    const result = updateDailyStreak(
      new Date(Date.UTC(2026, 1, 20, 9, 0, 0)),
      4,
      6,
      new Date(Date.UTC(2026, 1, 21, 12, 0, 0)),
    );
    expect(result.streakDays).toBe(5);
  });

  // T-8.12 Jouer demain maintient le streak
  it('T-8.12 jouer le meme jour ne casse pas le streak', () => {
    const result = updateDailyStreak(
      new Date(Date.UTC(2026, 1, 21, 9, 0, 0)),
      5,
      6,
      new Date(Date.UTC(2026, 1, 21, 20, 0, 0)),
    );
    expect(result.streakDays).toBe(5);
  });

  // T-8.13 Ne pas jouer pendant 48h reset le streak
  it('T-8.13 >48h reset le streak', () => {
    const result = updateDailyStreak(
      new Date(Date.UTC(2026, 1, 18, 9, 0, 0)),
      6,
      9,
      new Date(Date.UTC(2026, 1, 21, 9, 0, 0)),
    );
    expect(result.streakDays).toBe(1);
  });

  // T-8.14 Le record de streak est conserve meme apres un reset
  it('T-8.14 le record de streak est conserve', () => {
    const result = updateDailyStreak(
      new Date(Date.UTC(2026, 1, 18, 9, 0, 0)),
      6,
      14,
      new Date(Date.UTC(2026, 1, 21, 9, 0, 0)),
    );
    expect(result.streakBest).toBe(14);
  });

  // T-8.15 Le bonus XP 3 jours est de +10%
  it('T-8.15 bonus streak 3 jours = +10%', () => {
    expect(streakXpMultiplier(3)).toBeCloseTo(1.1);
  });

  // T-8.16 Le bonus XP 7 jours est de +25%
  it('T-8.16 bonus streak 7 jours = +25%', () => {
    expect(streakXpMultiplier(7)).toBeCloseTo(1.25);
  });

  // T-8.17 Le bonus XP 30 jours est de +100%
  it('T-8.17 bonus streak 30 jours = +100%', () => {
    expect(streakXpMultiplier(30)).toBeCloseTo(2);
  });

  // T-8.18 Le streak est calcule en UTC pour eviter les bugs de timezone
  it('T-8.18 le streak utilise le jour UTC', () => {
    const lastPlayed = new Date('2026-02-21T23:30:00-08:00'); // 2026-02-22 UTC
    const now = new Date('2026-02-22T00:30:00+01:00'); // 2026-02-21 UTC
    const result = updateDailyStreak(lastPlayed, 8, 8, now);
    expect(result.streakDays).toBe(8);
  });

  // T-8.34 Le total d'items est correct (15+10+8+12+6+5+3 = 59 items)
  it('T-8.34 le total d items de personnalisation est 59', () => {
    expect(inventoryItems).toHaveLength(59);
  });

  // T-8.42 Les 30 achievements sont definis avec titre, description, icone et XP
  it('T-8.42 les 30 achievements sont definis', () => {
    expect(achievements).toHaveLength(30);
    for (const achievement of achievements) {
      expect(achievement.title).toBeTruthy();
      expect(achievement.description).toBeTruthy();
      expect(achievement.iconUrl).toBeTruthy();
      expect(achievement.xpReward).toBeGreaterThan(0);
    }
  });

  // T-8.35 "Premier Pas" se declenche a la premiere mission completee
  it('T-8.35 Premier Pas se declenche', () => {
    const unlocked = evaluateAchievements(
      {
        completedMissions: 1,
        perfectMissions: 0,
        tapsCount: 0,
        level: 1,
        streakDays: 0,
      },
      [],
    );
    expect(unlocked).toContain('premier_pas');
  });

  // T-8.36 "Explorateur" se declenche quand toutes les planetes G1 sont debloquees
  it('T-8.36 Explorateur se declenche pour G1 completee', () => {
    const unlocked = evaluateAchievements(
      {
        completedMissions: 8,
        perfectMissions: 0,
        tapsCount: 0,
        level: 2,
        streakDays: 0,
        unlockedPlanetsByGalaxy: { 1: 4 },
        totalPlanetsByGalaxy: { 1: 4 },
      },
      [],
    );
    expect(unlocked).toContain('explorateur_g1');
  });

  // T-8.37 "Completiste" se declenche a 40/40 missions completees
  it('T-8.37 Completiste se declenche a 40 missions', () => {
    const unlocked = evaluateAchievements(
      {
        completedMissions: 40,
        perfectMissions: 12,
        tapsCount: 0,
        level: 20,
        streakDays: 4,
      },
      [],
    );
    expect(unlocked).toContain('completiste_40');
  });

  // T-8.38 "Tapoteur" se declenche apres 100 taps sur PotoBot
  it('T-8.38 Tapoteur se declenche a 100 taps', () => {
    const unlocked = evaluateAchievements(
      {
        completedMissions: 2,
        perfectMissions: 0,
        tapsCount: 100,
        level: 2,
        streakDays: 1,
      },
      [],
    );
    expect(unlocked).toContain('tapoteur_100');
  });

  // T-8.39 Un achievement ne peut etre debloque qu'une seule fois
  it('T-8.39 un achievement deja debloque ne revient pas', () => {
    const unlocked = evaluateAchievements(
      {
        completedMissions: 5,
        perfectMissions: 0,
        tapsCount: 0,
        level: 3,
        streakDays: 0,
      },
      ['premier_pas'],
    );
    expect(unlocked).not.toContain('premier_pas');
  });
});
