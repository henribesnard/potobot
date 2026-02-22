import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoAvatar } from '../../src/components/PotoAvatar';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoAvatar', () => {
  // T-2.12 PotoAvatar affiche l'image source fournie
  it('T-2.12 affiche l image source fournie', () => {
    renderWithTheme(
      <PotoAvatar source={{ uri: 'https://example.com/avatar.png' }} testID="avatar" />,
    );
    const avatar = screen.getByTestId('avatar');
    expect(avatar.props.source).toEqual({ uri: 'https://example.com/avatar.png' });
  });

  // T-2.13 PotoAvatar affiche un placeholder si pas d'image
  it('T-2.13 affiche un placeholder si pas d image', () => {
    renderWithTheme(<PotoAvatar placeholder="L" testID="avatar" />);
    expect(screen.getByText('L')).toBeTruthy();
  });
});
