import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoBadge } from '../../src/components/PotoBadge';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoBadge', () => {
  // T-2.19 PotoBadge affiche le nombre fourni
  it('T-2.19 affiche le nombre fourni', () => {
    renderWithTheme(<PotoBadge count={5} />);
    expect(screen.getByText('5')).toBeTruthy();
  });

  it('affiche 99+ pour les grands nombres', () => {
    renderWithTheme(<PotoBadge count={150} />);
    expect(screen.getByText('99+')).toBeTruthy();
  });
});
