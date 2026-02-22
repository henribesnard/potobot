import React from 'react';
import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { PotoCard } from '../../src/components/PotoCard';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoCard', () => {
  // T-2.11 PotoCard rend ses children
  it('T-2.11 rend ses children', () => {
    renderWithTheme(
      <PotoCard>
        <Text>Contenu de la carte</Text>
      </PotoCard>,
    );
    expect(screen.getByText('Contenu de la carte')).toBeTruthy();
  });
});
