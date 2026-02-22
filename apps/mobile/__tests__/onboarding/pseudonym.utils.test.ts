import { buildUsername, sanitizePseudonym } from '../../src/onboarding/pseudonym.utils';

describe('Onboarding pseudonym utils', () => {
  // T-3.14 Le pseudo custom est limite a 20 caracteres
  it('T-3.14 limite le pseudo custom a 20 caracteres', () => {
    const value = sanitizePseudonym('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    expect(value.length).toBe(20);
  });

  // T-3.15 Le pseudo custom rejette les caracteres speciaux dangereux
  it('T-3.15 rejette les caracteres speciaux dangereux', () => {
    const value = sanitizePseudonym('<script>alert(1)</script> Léo !');
    expect(value.includes('<')).toBe(false);
    expect(value.includes('>')).toBe(false);
    expect(value.includes('/')).toBe(false);
  });

  it('construit un username en snake_case sans accents', () => {
    expect(buildUsername('Léo Super Code')).toBe('leo_super_code');
  });
});
