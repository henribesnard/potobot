import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import { OnboardingProvider } from '../../src/onboarding/OnboardingContext';
import PseudonymScreen from '../../app/onboarding/pseudonym';

function renderScreen() {
  return render(
    <ThemeProvider>
      <OnboardingProvider>
        <PseudonymScreen />
      </OnboardingProvider>
    </ThemeProvider>,
  );
}

describe('Pseudonym onboarding screen', () => {
  // T-3.8 L'ecran affiche les 4 categories de pseudos
  it('T-3.8 affiche les 4 categories de pseudos', () => {
    renderScreen();

    expect(screen.getByText('animals')).toBeTruthy();
    expect(screen.getByText('planets')).toBeTruthy();
    expect(screen.getByText('superheroes')).toBeTruthy();
    expect(screen.getByText('candies')).toBeTruthy();
  });

  // T-3.11 Le bouton "Continuer" est desactive sans selection
  it('T-3.11 desactive Continuer sans pseudo choisi', () => {
    renderScreen();
    const button = screen.getByTestId('pseudonym-continue');
    expect(button.props.accessibilityState?.disabled).toBe(true);
  });

  // T-3.12 Le bouton "Continuer" est actif avec un pseudo selectionne
  it('T-3.12 active Continuer apres selection d un pseudo', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Chaton Flash'));

    const button = screen.getByTestId('pseudonym-continue');
    expect(button.props.accessibilityState?.disabled).toBe(false);
  });
});
