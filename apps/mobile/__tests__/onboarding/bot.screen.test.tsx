import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import { OnboardingProvider } from '../../src/onboarding/OnboardingContext';
import BotSelectionScreen from '../../app/onboarding/bot';

function renderScreen() {
  return render(
    <ThemeProvider>
      <OnboardingProvider>
        <BotSelectionScreen />
      </OnboardingProvider>
    </ThemeProvider>,
  );
}

describe('Bot onboarding screen', () => {
  // T-3.16 Le carrousel affiche les 6 PotoBots
  it('T-3.16 affiche les 6 PotoBots', () => {
    renderScreen();

    expect(screen.getAllByText('Bolt').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Pixel').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Nova').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Glitch').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Spark').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Byte').length).toBeGreaterThanOrEqual(1);
  });

  // T-3.22 Le bouton "Choisir" est toujours actif (selection par defaut)
  it('T-3.22 garde le bouton Choisir actif par defaut', () => {
    renderScreen();
    const button = screen.getByTestId('bot-continue');
    expect(button.props.accessibilityState?.disabled).toBe(false);
  });
});
