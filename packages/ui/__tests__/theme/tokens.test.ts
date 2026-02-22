import { colors } from '../../src/theme/colors';
import { typography, fontSizes, fontFamilies } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';

describe('Theme tokens', () => {
  // T-2.27 Les couleurs primary/secondary/warning/alert/success sont correctes
  it('T-2.27 les couleurs primary/secondary/warning/alert/success sont correctes', () => {
    expect(colors.primary).toBe('#7C3AED');
    expect(colors.secondary).toBe('#0D9488');
    expect(colors.warning).toBe('#F59E0B');
    expect(colors.alert).toBe('#EA580C');
    expect(colors.success).toBe('#16A34A');
  });

  // T-2.28 Les tailles typographiques respectent l'echelle definie
  it('T-2.28 les tailles typographiques respectent l echelle definie', () => {
    expect(fontSizes.h1).toBe(32);
    expect(fontSizes.h2).toBe(24);
    expect(fontSizes.h3).toBe(20);
    expect(fontSizes.body).toBe(16);
    expect(fontSizes.caption).toBe(14);
  });

  // T-2.29 Le spacing respecte l'echelle definie (xs=4, sm=8, md=16...)
  it('T-2.29 le spacing respecte l echelle definie', () => {
    expect(spacing.xs).toBe(4);
    expect(spacing.sm).toBe(8);
    expect(spacing.md).toBe(16);
    expect(spacing.lg).toBe(24);
    expect(spacing.xl).toBe(32);
    expect(spacing.xxl).toBe(48);
  });

  it('typography utilise Baloo2 pour les titres et Nunito pour le corps', () => {
    expect(fontFamilies.heading).toBe('Baloo2-Bold');
    expect(fontFamilies.body).toBe('Nunito-Regular');
    expect(typography.h1.fontFamily).toBe('Baloo2-Bold');
    expect(typography.h2.fontFamily).toBe('Baloo2-Bold');
    expect(typography.h3.fontFamily).toBe('Baloo2-Bold');
    expect(typography.body.fontFamily).toBe('Nunito-Regular');
    expect(typography.caption.fontFamily).toBe('Nunito-Regular');
  });
});
