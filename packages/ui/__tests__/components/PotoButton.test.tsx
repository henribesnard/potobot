import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PotoButton } from '../../src/components/PotoButton';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoButton', () => {
  // T-2.6 PotoButton affiche le label
  it('T-2.6 affiche le label', () => {
    renderWithTheme(<PotoButton label="Jouer" onPress={() => {}} />);
    expect(screen.getByText('Jouer')).toBeTruthy();
  });

  // T-2.7 PotoButton appelle onPress quand il est presse
  it('T-2.7 appelle onPress quand il est presse', () => {
    const onPress = jest.fn();
    renderWithTheme(<PotoButton label="Jouer" onPress={onPress} testID="btn" />);
    fireEvent.press(screen.getByTestId('btn'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  // T-2.8 PotoButton est desactive quand disabled=true
  it('T-2.8 est desactive quand disabled=true', () => {
    const onPress = jest.fn();
    renderWithTheme(<PotoButton label="Jouer" onPress={onPress} disabled testID="btn" />);
    fireEvent.press(screen.getByTestId('btn'));
    expect(onPress).not.toHaveBeenCalled();
  });

  // T-2.9 PotoButton a un touch target >= 48x48
  it('T-2.9 a un touch target >= 48x48', () => {
    renderWithTheme(<PotoButton label="Jouer" onPress={() => {}} testID="btn" />);
    const btn = screen.getByTestId('btn');
    // The Pressable wraps an Animated.View with minHeight/minWidth 48
    // Check the inner view styles
    const innerView = btn.children[0] as { props: { style: Record<string, unknown>[] } };
    const flatStyle = Object.assign({}, ...innerView.props.style.filter(Boolean));
    expect(flatStyle.minHeight).toBeGreaterThanOrEqual(48);
    expect(flatStyle.minWidth).toBeGreaterThanOrEqual(48);
  });

  // T-2.10 PotoButton applique la variante primary (couleur violette)
  it('T-2.10 applique la variante primary (couleur violette)', () => {
    renderWithTheme(<PotoButton label="Jouer" onPress={() => {}} variant="primary" testID="btn" />);
    const btn = screen.getByTestId('btn');
    const innerView = btn.children[0] as { props: { style: Record<string, unknown>[] } };
    const flatStyle = Object.assign({}, ...innerView.props.style.filter(Boolean));
    expect(flatStyle.backgroundColor).toBe('#7C3AED');
  });
});
