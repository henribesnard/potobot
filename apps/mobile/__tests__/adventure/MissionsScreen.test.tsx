import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import MissionsScreen from '../../app/(app)/adventure/[galaxyId]/[planetId]/index';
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
    getMissionState: jest.fn((_galaxyId: number, _planetId: number, missionId: number) =>
      missionId === 1 ? 'unlocked' : 'locked',
    ),
    getMissionStars: jest.fn(() => 0),
    getPlanetState: jest.fn(),
    getPlanetCompletion: jest.fn(),
    getPlanetProgressCount: jest.fn(),
    getGalaxyProgress: jest.fn(),
    isGalaxyUnlocked: jest.fn(),
    ...overrides,
  };
}

function renderScreen() {
  return render(
    <ThemeProvider>
      <MissionsScreen />
    </ThemeProvider>,
  );
}

describe('Missions screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    expoRouter.useLocalSearchParams.mockReturnValue({ galaxyId: '1', planetId: '11' });
    mockedUseProgression.mockReturnValue(createProgressionMock());
  });

  // T-4.26 La vue missions affiche 3 missions + 1 projet
  it('T-4.26 affiche 4 activites', () => {
    renderScreen();
    expect(screen.getByTestId('mission-card-1')).toBeTruthy();
    expect(screen.getByTestId('mission-card-2')).toBeTruthy();
    expect(screen.getByTestId('mission-card-3')).toBeTruthy();
    expect(screen.getByTestId('mission-card-4')).toBeTruthy();
  });

  // T-4.27 La premiere mission est debloquee
  it('T-4.27 debloque la premiere mission', () => {
    renderScreen();
    expect(screen.getByTestId('mission-state-1').children.join('')).toContain('Debloquee');
  });

  // T-4.28 Les missions se debloquent en sequence
  it('T-4.28 garde la mission 2 verrouillee tant que la 1 n est pas completee', () => {
    renderScreen();
    expect(screen.getByTestId('mission-state-2').children.join('')).toContain('Verrouillee');
  });

  // T-4.29 Une mission completee affiche ses etoiles
  it('T-4.29 affiche les etoiles pour mission completee', () => {
    mockedUseProgression.mockReturnValue(
      createProgressionMock({
        getMissionState: jest.fn((_galaxyId: number, _planetId: number, missionId: number) =>
          missionId === 1 ? 'completed' : 'locked',
        ),
        getMissionStars: jest.fn((_galaxyId: number, _planetId: number, missionId: number) =>
          missionId === 1 ? 3 : 0,
        ),
      }),
    );

    renderScreen();
    expect(screen.getByTestId('mission-card-1-stars')).toBeTruthy();
  });

  // T-4.30 Le mega-projet est visuellement distinct
  it('T-4.30 distingue le mega-projet', () => {
    renderScreen();
    expect(screen.getByTestId('mission-project-4')).toBeTruthy();
  });

  // T-4.31 Cliquer sur une mission debloquee navigue vers l'ecran de jeu
  it('T-4.31 navigue sur mission debloquee', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('mission-row-1'));
    expect(expoRouter.__mockRouter.push).toHaveBeenCalledWith('/(app)/adventure/1/11/1');
  });

  // T-4.32 Cliquer sur une mission verrouilee ne fait rien
  it('T-4.32 ignore le clic sur mission verrouillee', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('mission-row-2'));
    expect(expoRouter.__mockRouter.push).not.toHaveBeenCalled();
  });
});
