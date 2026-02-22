import { pseudonyms, pseudonymsByCategory, starterBots } from '../src';

describe('Onboarding shared data', () => {
  // T-3.1 Le fichier pseudonyms contient exactement 40 pseudos
  it('T-3.1 contient exactement 40 pseudos', () => {
    expect(pseudonyms).toHaveLength(40);
  });

  // T-3.2 Les pseudos sont repartis en 4 categories de 10
  it('T-3.2 repartit les pseudos en 4 categories de 10', () => {
    const categories = Object.keys(pseudonymsByCategory);
    expect(categories).toHaveLength(4);

    for (const category of categories) {
      expect(pseudonymsByCategory[category as keyof typeof pseudonymsByCategory]).toHaveLength(10);
    }
  });

  // T-3.3 Tous les pseudos sont uniques
  it('T-3.3 tous les pseudos sont uniques', () => {
    const labels = pseudonyms.map((item) => item.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  // T-3.4 Le fichier starterBots contient exactement 6 robots
  it('T-3.4 contient exactement 6 robots', () => {
    expect(starterBots).toHaveLength(6);
  });

  // T-3.5 Chaque robot a un id, name, color, description, eyeShape
  it('T-3.5 chaque robot contient les champs requis', () => {
    for (const bot of starterBots) {
      expect(bot.id).toBeTruthy();
      expect(bot.name).toBeTruthy();
      expect(bot.color).toBeTruthy();
      expect(bot.description).toBeTruthy();
      expect(bot.eyeShape).toBeTruthy();
    }
  });

  // T-3.6 Tous les ids de robots sont uniques
  it('T-3.6 tous les ids de robots sont uniques', () => {
    const ids = starterBots.map((bot) => bot.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // T-3.7 Toutes les couleurs sont des hex valides
  it('T-3.7 toutes les couleurs sont des hex valides', () => {
    const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
    for (const bot of starterBots) {
      expect(hexColorRegex.test(bot.color)).toBe(true);
    }
  });
});
