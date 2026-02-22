import React from 'react';
import { render, screen } from '@testing-library/react-native';
import RootLayout from '../app/_layout';

describe('App', () => {
  // T-0.7 L'app mobile se monte sans erreur
  it('T-0.7 se monte sans erreur', () => {
    const { toJSON } = render(<RootLayout />);
    expect(toJSON()).toBeTruthy();
  });

  // T-0.8 Le root layout rend le ThemeProvider
  it('T-0.8 le root layout rend le slot', () => {
    render(<RootLayout />);
    expect(screen.getByTestId('slot')).toBeTruthy();
  });
});
