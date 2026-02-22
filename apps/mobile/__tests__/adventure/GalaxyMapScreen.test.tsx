import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import GalaxyMapScreen from '../../app/(app)/adventure/index';
import { useProgression } from '../../src/hooks/useProgression';

jest.mock('../../src/hooks/useProgression', () => ({
  useProgression: jest.fn(),
}));

const mockedUseProgression = useProgression as jest.MockedFunction<typeof useProgression>;

const expoRouter = require('expo-router') as {
  __mockRouter: {
    push: jest.Mock;
    replace: jest.Mock;
    back: jest.Mock;
    navigate: jest.Mock;
  };
};

function renderScreen() {
  return render(
    <ThemeProvider>
      <GalaxyMapScreen />
    </ThemeProvider>,
  );
}

describe('Galaxy map screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseProgression.mockReturnValue({
      isLoading: false,
      error: null,
      summary: null,
      nextMission: null,
      stats: {
        completedMissions: 0,
        totalMissions: 40,
        totalStars: 0,
        estimatedPlayMinutes: 0,
        masteredSkills: [],
      },
      refreshProgression: jest.fn(),
      getMissionState: jest.fn(),
      getMissionStars: jest.fn(),
      getPlanetState: jest.fn(),
      getPlanetCompletion: jest.fn(),
      getPlanetProgressCount: jest.fn(),
      getGalaxyProgress: jest.fn((galaxyId: number) => (galaxyId === 1 ? 35 : 0)),
      isGalaxyUnlocked: jest.fn((galaxyId: number) => galaxyId === 1),
    });
  });

  // T-4.15 La carte affiche 3 galaxies
  it('T-4.15 affiche les 3 galaxies', () => {
    renderScreen();
    expect(screen.getByText('La Mecanique du Monde')).toBeTruthy();
    expect(screen.getByText('Le Cerveau de PotoBot')).toBeTruthy();
    expect(screen.getByText('PotoBot Apprend Seul')).toBeTruthy();
  });

  // T-4.16 et T-4.17 etat de verrouillage des galaxies au depart
  it('T-4.16/T-4.17 garde galaxie 1 debloquee et les autres verrouillees', () => {
    renderScreen();
    expect(screen.getByTestId('galaxy-status-1').children.join('')).toContain('Debloquee');
    expect(screen.getByTestId('galaxy-status-2').children.join('')).toContain('Verrouillee');
    expect(screen.getByTestId('galaxy-status-3').children.join('')).toContain('Verrouillee');
  });

  // T-4.18 Le pourcentage de progression s'affiche correctement
  it('T-4.18 affiche le pourcentage de progression', () => {
    renderScreen();
    expect(screen.getByTestId('galaxy-progress-1').children.join('')).toContain('35%');
  });

  // T-4.19 Cliquer sur une galaxie debloquee navigue vers ses planetes
  it('T-4.19 navigue vers la galaxie debloquee', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('galaxy-card-1'));
    expect(expoRouter.__mockRouter.push).toHaveBeenCalledWith('/(app)/adventure/1');
  });

  // T-4.20 Cliquer sur une galaxie verrouillee ne navigue pas
  it('T-4.20 ne navigue pas sur galaxie verrouillee', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('galaxy-card-2'));
    expect(expoRouter.__mockRouter.push).not.toHaveBeenCalled();
    expect(screen.getByTestId('galaxy-locked-message')).toBeTruthy();
  });
});
