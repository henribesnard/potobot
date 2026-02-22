import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoProgressBar } from '../../src/components/PotoProgressBar';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoProgressBar', () => {
  // T-2.14 PotoProgressBar affiche la progression correcte (50%)
  it('T-2.14 affiche la progression correcte (50%)', () => {
    renderWithTheme(<PotoProgressBar progress={0.5} testID="bar" />);
    const fill = screen.getByTestId('bar-fill');
    const flatStyle = Array.isArray(fill.props.style)
      ? Object.assign({}, ...fill.props.style)
      : fill.props.style;
    expect(flatStyle.width).toBe('50%');
  });

  // T-2.15 PotoProgressBar affiche 0% sans debordement
  it('T-2.15 affiche 0% sans debordement', () => {
    renderWithTheme(<PotoProgressBar progress={-0.5} testID="bar" />);
    const fill = screen.getByTestId('bar-fill');
    const flatStyle = Array.isArray(fill.props.style)
      ? Object.assign({}, ...fill.props.style)
      : fill.props.style;
    expect(flatStyle.width).toBe('0%');
  });

  // T-2.16 PotoProgressBar affiche 100% sans debordement
  it('T-2.16 affiche 100% sans debordement', () => {
    renderWithTheme(<PotoProgressBar progress={1.5} testID="bar" />);
    const fill = screen.getByTestId('bar-fill');
    const flatStyle = Array.isArray(fill.props.style)
      ? Object.assign({}, ...fill.props.style)
      : fill.props.style;
    expect(flatStyle.width).toBe('100%');
  });
});
