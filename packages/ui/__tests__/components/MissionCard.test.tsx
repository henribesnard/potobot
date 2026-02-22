import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { MissionCard } from '../../src/components/MissionCard';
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

describe('MissionCard', () => {
  // T-2.37 MissionCard affiche l'etat "locked" avec un cadenas
  it('T-2.37 affiche l etat locked avec un cadenas', () => {
    renderWithTheme(<MissionCard title="Mission 1" state="locked" testID="mission" />);
    expect(screen.getByTestId('mission-lock')).toBeTruthy();
  });

  // T-2.38 MissionCard affiche l'etat "completed" avec les etoiles
  it('T-2.38 affiche l etat completed avec les etoiles', () => {
    renderWithTheme(<MissionCard title="Mission 1" state="completed" stars={2} testID="mission" />);
    expect(screen.getByTestId('mission-stars')).toBeTruthy();
  });

  // T-2.39 MissionCard n'est pas cliquable quand locked
  it('T-2.39 n est pas cliquable quand locked', () => {
    const onPress = jest.fn();
    renderWithTheme(
      <MissionCard title="Mission 1" state="locked" onPress={onPress} testID="mission" />,
    );
    fireEvent.press(screen.getByTestId('mission'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
