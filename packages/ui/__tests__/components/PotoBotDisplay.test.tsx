import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoBotDisplay } from '../../src/components/PotoBotDisplay';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoBotDisplay', () => {
  // T-2.42 PotoBotDisplay rend le robot avec la couleur choisie
  it('T-2.42 rend le robot avec la couleur choisie', () => {
    renderWithTheme(<PotoBotDisplay color="#FF0000" testID="bot" />);
    const body = screen.getByTestId('bot-body');
    const flatStyle = Array.isArray(body.props.style)
      ? Object.assign({}, ...body.props.style)
      : body.props.style;
    expect(flatStyle.backgroundColor).toBe('#FF0000');
  });

  // T-2.43 PotoBotDisplay rend les accessoires actifs
  it('T-2.43 rend les accessoires actifs', () => {
    renderWithTheme(
      <PotoBotDisplay
        color="#7C3AED"
        accessories={{ hat: true, glasses: true, antenna: true }}
        testID="bot"
      />,
    );
    expect(screen.getByTestId('bot-hat')).toBeTruthy();
    expect(screen.getByTestId('bot-glasses')).toBeTruthy();
    expect(screen.getByTestId('bot-antenna')).toBeTruthy();
  });
});
