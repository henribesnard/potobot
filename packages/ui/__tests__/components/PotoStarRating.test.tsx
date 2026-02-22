import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoStarRating } from '../../src/components/PotoStarRating';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => React.createElement(View, props),
    Svg: (props: Record<string, unknown>) => React.createElement(View, props),
    Path: (props: Record<string, unknown>) => React.createElement(View, props),
  };
});

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoStarRating', () => {
  // T-2.17 PotoStarRating affiche 0 etoiles pleines pour score 0
  it('T-2.17 affiche 0 etoiles pleines pour score 0', () => {
    renderWithTheme(<PotoStarRating rating={0} testID="stars" />);
    // All 3 stars should have star-outline label
    expect(screen.getByTestId('stars-star-0').props.accessibilityLabel).toBe('star-outline');
    expect(screen.getByTestId('stars-star-1').props.accessibilityLabel).toBe('star-outline');
    expect(screen.getByTestId('stars-star-2').props.accessibilityLabel).toBe('star-outline');
  });

  // T-2.18 PotoStarRating affiche 3 etoiles pleines pour score 3
  it('T-2.18 affiche 3 etoiles pleines pour score 3', () => {
    renderWithTheme(<PotoStarRating rating={3} testID="stars" />);
    expect(screen.getByTestId('stars-star-0').props.accessibilityLabel).toBe('star');
    expect(screen.getByTestId('stars-star-1').props.accessibilityLabel).toBe('star');
    expect(screen.getByTestId('stars-star-2').props.accessibilityLabel).toBe('star');
  });
});
