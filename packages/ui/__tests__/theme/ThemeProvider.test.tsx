import React from 'react';
import { Text, Pressable } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { useTheme } from '../../src/theme/ThemeContext';

function ThemeConsumer() {
  const { theme, mode, toggleMode } = useTheme();
  return (
    <>
      <Text testID="mode">{mode}</Text>
      <Text testID="bg">{theme.colors.background}</Text>
      <Text testID="text">{theme.colors.text}</Text>
      <Text testID="primary">{theme.colors.primary}</Text>
      <Pressable testID="toggle" onPress={toggleMode}>
        <Text>Toggle</Text>
      </Pressable>
    </>
  );
}

describe('ThemeProvider', () => {
  // T-2.25 ThemeProvider fournit les couleurs du mode sombre par defaut
  it('T-2.25 fournit les couleurs du mode sombre par defaut', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('mode').props.children).toBe('dark');
    expect(screen.getByTestId('bg').props.children).toBe('#1A1A2E');
    expect(screen.getByTestId('text').props.children).toBe('#FFFFFF');
  });

  // T-2.26 ThemeProvider bascule en mode clair quand demande
  it('T-2.26 bascule en mode clair quand demande', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    fireEvent.press(screen.getByTestId('toggle'));

    expect(screen.getByTestId('mode').props.children).toBe('light');
    expect(screen.getByTestId('bg').props.children).toBe('#F8FAFC');
    expect(screen.getByTestId('text').props.children).toBe('#1E293B');
  });

  it('accepte initialMode light', () => {
    render(
      <ThemeProvider initialMode="light">
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('mode').props.children).toBe('light');
    expect(screen.getByTestId('bg').props.children).toBe('#F8FAFC');
  });
});
