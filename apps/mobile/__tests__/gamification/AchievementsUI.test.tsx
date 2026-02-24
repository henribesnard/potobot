import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import { AchievementToast, TrophyGrid } from '../../src/components/gamification';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('Achievements UI', () => {
  // T-8.40 La notification d'achievement s'affiche correctement
  it("T-8.40 le toast d'achievement s'affiche", () => {
    const onDismiss = jest.fn();
    renderWithTheme(<AchievementToast visible title="Premier Pas" onDismiss={onDismiss} />);
    expect(screen.getByTestId('achievement-toast')).toBeTruthy();
    expect(screen.getByText('Premier Pas')).toBeTruthy();
    fireEvent.press(screen.getByTestId('achievement-toast'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  // T-8.41 L'ecran "Mes Trophees" affiche tous les achievements avec leur etat
  it('T-8.41 la grille affiche les achievements avec etat', () => {
    renderWithTheme(<TrophyGrid unlockedCodes={['premier_pas']} />);
    expect(screen.getByTestId('trophy-premier_pas')).toBeTruthy();
    expect(screen.getByTestId('trophy-completiste_40')).toBeTruthy();
    expect(screen.getAllByText(/Debloque|Verrouille/).length).toBeGreaterThan(1);
  });
});
