import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import PlanetsScreen from '../../app/(app)/adventure/[galaxyId]/index';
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
  useLocalSearchParams: jest.Mock;
};

function renderScreen() {
  return render(
    <ThemeProvider>
      <PlanetsScreen />
    </ThemeProvider>,
  );
}

function createProgressionMock(overrides: Partial<ReturnType<typeof useProgression>> = {}) {
  return {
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
    getPlanetState: jest.fn((_galaxyId: number, planetId: number) => {
      if (planetId === 11) return 'current';
      return 'locked';
    }),
    getPlanetCompletion: jest.fn((_galaxyId: number, planetId: number) =>
      planetId === 11 ? 50 : 0,
    ),
    getPlanetProgressCount: jest.fn((_galaxyId: number, planetId: number) => ({
      completedCount: planetId === 11 ? 2 : 0,
      totalCount: 4,
    })),
    getGalaxyProgress: jest.fn(),
    isGalaxyUnlocked: jest.fn(),
    ...overrides,
  };
}

describe('Planets screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    expoRouter.useLocalSearchParams.mockReturnValue({ galaxyId: '1' });
    mockedUseProgression.mockReturnValue(createProgressionMock());
  });

  // T-4.21 La vue planetes affiche les planetes de la galaxie selectionnee
  it('T-4.21 affiche les planetes de la galaxie', () => {
    renderScreen();
    expect(screen.getAllByText('Les Ordres').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Les Choix').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Les Repetitions').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Les Variables').length).toBeGreaterThan(0);
  });

  // T-4.22 La premiere planete est debloquee
  it('T-4.22 la premiere planete est debloquee', () => {
    renderScreen();
    expect(screen.getByTestId('planet-status-11').children.join('')).toContain('En cours');
  });

  // T-4.23 Les planetes suivantes sont verrouillees si la precedente n'est pas complete
  it('T-4.23 verrouille les planetes suivantes', () => {
    renderScreen();
    expect(screen.getByTestId('planet-status-12').children.join('')).toContain('Verrouillee');
    expect(screen.getByTestId('planet-status-13').children.join('')).toContain('Verrouillee');
  });

  // T-4.24 Une planete complete affiche sa barre a 100%
  it('T-4.24 affiche 100% pour une planete complete', () => {
    mockedUseProgression.mockReturnValue(
      createProgressionMock({
        getPlanetState: jest.fn((_galaxyId: number, planetId: number) =>
          planetId === 11 ? 'completed' : 'locked',
        ),
        getPlanetCompletion: jest.fn((_galaxyId: number, planetId: number) =>
          planetId === 11 ? 100 : 0,
        ),
        getPlanetProgressCount: jest.fn((_galaxyId: number, planetId: number) => ({
          completedCount: planetId === 11 ? 4 : 0,
          totalCount: 4,
        })),
      }),
    );

    renderScreen();
    expect(screen.getByTestId('planet-progress-11').children.join('')).toContain('100%');
  });

  // T-4.25 Cliquer sur une planete debloquee navigue vers ses missions
  it('T-4.25 navigue quand une planete est debloquee', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('planet-card-11'));
    expect(expoRouter.__mockRouter.push).toHaveBeenCalledWith('/(app)/adventure/1/11');
  });
});
