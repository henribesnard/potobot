import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoLoader } from '../../src/components/PotoLoader';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoLoader', () => {
  // T-2.24 PotoLoader est visible quand loading=true
  it('T-2.24 est visible quand loading=true', () => {
    renderWithTheme(<PotoLoader loading={true} testID="loader" />);
    expect(screen.getByTestId('loader')).toBeTruthy();
  });

  it('n est pas visible quand loading=false', () => {
    renderWithTheme(<PotoLoader loading={false} testID="loader" />);
    expect(screen.queryByTestId('loader')).toBeNull();
  });
});
