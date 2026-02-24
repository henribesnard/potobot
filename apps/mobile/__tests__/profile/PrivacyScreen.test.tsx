import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import PrivacyPolicyScreen from '../../app/privacy';

function renderScreen() {
  return render(
    <ThemeProvider>
      <PrivacyPolicyScreen />
    </ThemeProvider>,
  );
}

describe('Privacy policy screen', () => {
  // T-10.8 La politique de confidentialite est accessible dans l'application
  it('T-10.8 affiche la politique en version enfant et parent, FR/EN', () => {
    renderScreen();

    expect(screen.getByTestId('screen-privacy-policy')).toBeTruthy();
    expect(screen.getByText('Politique de confidentialite')).toBeTruthy();

    fireEvent.press(screen.getByTestId('privacy-audience-parent'));
    expect(screen.getByText(/Conformite RGPD\/COPPA/)).toBeTruthy();

    fireEvent.press(screen.getByTestId('privacy-language-en'));
    expect(screen.getByText(/GDPR\/COPPA compliance/)).toBeTruthy();
  });
});
