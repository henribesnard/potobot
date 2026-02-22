import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoButton } from '../../src/components/PotoButton';
import { PotoAvatar } from '../../src/components/PotoAvatar';
import { PotoModal } from '../../src/components/PotoModal';
import { PotoInput } from '../../src/components/PotoInput';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { colors } from '../../src/theme/colors';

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

// Utility: calculate relative luminance (WCAG 2.1)
function relativeLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const linearize = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Accessibility', () => {
  // T-2.44 Tous les boutons ont un accessibilityLabel
  it('T-2.44 tous les boutons ont un accessibilityLabel', () => {
    renderWithTheme(<PotoButton label="Jouer" onPress={() => {}} testID="btn" />);
    const btn = screen.getByTestId('btn');
    expect(btn.props.accessibilityLabel).toBe('Jouer');
  });

  // T-2.45 Toutes les images ont un accessibilityLabel
  it('T-2.45 toutes les images ont un accessibilityLabel', () => {
    renderWithTheme(<PotoAvatar source={{ uri: 'https://example.com/a.png' }} testID="avatar" />);
    const avatar = screen.getByTestId('avatar');
    expect(avatar.props.accessibilityLabel).toBe('Avatar');
  });

  // T-2.46 Le contraste texte/fond respecte le ratio WCAG AA (4.5:1)
  it('T-2.46 le contraste texte/fond respecte le ratio WCAG AA (4.5:1)', () => {
    // Dark mode: white text on dark background
    const darkTextBg = contrastRatio(colors.text.dark, colors.background.dark);
    expect(darkTextBg).toBeGreaterThanOrEqual(4.5);

    // Light mode: dark text on light background
    const lightTextBg = contrastRatio(colors.text.light, colors.background.light);
    expect(lightTextBg).toBeGreaterThanOrEqual(4.5);
  });

  // T-2.47 Les touch targets sont >= 48x48 sur tous les elements interactifs
  it('T-2.47 les touch targets sont >= 48x48 sur tous les elements interactifs', () => {
    renderWithTheme(<PotoButton label="Tap" onPress={() => {}} testID="btn" />);
    const btn = screen.getByTestId('btn');
    const innerView = btn.children[0] as { props: { style: Record<string, unknown>[] } };
    const flatStyle = Object.assign({}, ...innerView.props.style.filter(Boolean));
    expect(flatStyle.minHeight).toBeGreaterThanOrEqual(48);
    expect(flatStyle.minWidth).toBeGreaterThanOrEqual(48);

    // Also check PotoInput
    renderWithTheme(<PotoInput value="" onChangeText={() => {}} testID="input" />);
    const input = screen.getByTestId('input');
    const inputStyle = Array.isArray(input.props.style)
      ? Object.assign({}, ...input.props.style)
      : input.props.style;
    expect(inputStyle.minHeight).toBeGreaterThanOrEqual(48);

    // Also check PotoModal close button
    renderWithTheme(
      <PotoModal visible={true} onClose={() => {}} testID="modal">
        <></>
      </PotoModal>,
    );
    const closeBtn = screen.getByTestId('modal-close');
    const closeStyle = Array.isArray(closeBtn.props.style)
      ? Object.assign({}, ...closeBtn.props.style)
      : closeBtn.props.style;
    expect(closeStyle.minHeight).toBeGreaterThanOrEqual(48);
    expect(closeStyle.minWidth).toBeGreaterThanOrEqual(48);
  });
});
