import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { XpBar } from '../../src/components/XpBar';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('XpBar', () => {
  // T-2.40 XpBar affiche le niveau correct
  it('T-2.40 affiche le niveau correct', () => {
    renderWithTheme(<XpBar level={5} currentXp={150} xpForNextLevel={200} testID="xp" />);
    const levelText = screen.getByTestId('xp-level');
    expect(levelText.props.children).toEqual(['Niveau ', 5]);
  });

  // T-2.41 XpBar affiche le pourcentage de progression vers le niveau suivant
  it('T-2.41 affiche le pourcentage de progression vers le niveau suivant', () => {
    renderWithTheme(<XpBar level={5} currentXp={150} xpForNextLevel={200} testID="xp" />);
    const bar = screen.getByTestId('xp-bar-fill');
    const flatStyle = Array.isArray(bar.props.style)
      ? Object.assign({}, ...bar.props.style)
      : bar.props.style;
    expect(flatStyle.width).toBe('75%');
  });
});
