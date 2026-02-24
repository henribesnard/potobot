import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import DashboardScreen from '../../app/(app)/index';
import { useProgression } from '../../src/hooks/useProgression';
import { useUser } from '../../src/hooks/useUser';

jest.mock('../../src/hooks/useUser', () => ({
  useUser: jest.fn(),
}));

jest.mock('../../src/hooks/useProgression', () => ({
  useProgression: jest.fn(),
}));

const mockedUseUser = useUser as jest.MockedFunction<typeof useUser>;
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
      <DashboardScreen />
    </ThemeProvider>,
  );
}

describe('Dashboard screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseUser.mockReturnValue({
      user: {
        id: 'u-1',
        username: 'luna',
        displayName: 'Luna',
        avatarId: 'bolt',
        level: 3,
        xp: 720,
        streakDays: 4,
        profile: {
          potobotName: 'Bolt',
          potobotSkinId: 'default',
        },
      },
      isLoading: false,
      error: null,
      level: 3,
      xp: 720,
      streakDays: 4,
      levelProgress: {
        currentLevelXp: 120,
        xpForNextLevel: 600,
        totalXp: 720,
      },
      refreshUser: jest.fn(),
    });

    mockedUseProgression.mockReturnValue({
      isLoading: false,
      error: null,
      summary: null,
      nextMission: {
        galaxyId: 1,
        planetId: 11,
        missionId: 2,
        title: 'Mission 2 - Circuit du matin',
      },
      stats: {
        completedMissions: 4,
        totalMissions: 40,
        totalStars: 5,
        estimatedPlayMinutes: 48,
        masteredSkills: ['sequence'],
      },
      refreshProgression: jest.fn(),
      getMissionState: jest.fn(),
      getMissionStars: jest.fn(),
      getPlanetState: jest.fn(() => 'locked'),
      getPlanetCompletion: jest.fn(),
      getPlanetProgressCount: jest.fn(),
      getGalaxyProgress: jest.fn((galaxyId: number) => (galaxyId === 1 ? 40 : 0)),
      isGalaxyUnlocked: jest.fn(),
    });
  });

  // T-4.9 Le dashboard affiche le PotoBot de l'utilisateur
  it('T-4.9 affiche le PotoBot', () => {
    renderScreen();
    expect(screen.getByTestId('dashboard-bot')).toBeTruthy();
  });

  // T-4.10 Le dashboard affiche le niveau et l'XP
  it('T-4.10 affiche le niveau et XP', () => {
    renderScreen();
    expect(screen.getByTestId('dashboard-xp-level')).toBeTruthy();
    expect(screen.getByText('120/600 XP')).toBeTruthy();
  });

  // T-4.11 Le dashboard affiche le streak
  it('T-4.11 affiche le streak', () => {
    renderScreen();
    expect(screen.getByTestId('dashboard-streak')).toBeTruthy();
    expect(screen.getByText('4j')).toBeTruthy();
  });

  // T-4.12 Le dashboard affiche la suggestion de prochaine mission
  it('T-4.12 affiche la prochaine mission', () => {
    renderScreen();
    expect(screen.getByText('Mission 2 - Circuit du matin')).toBeTruthy();
  });

  // T-4.13 Le bouton "Continuer" navigue vers la mission en cours
  it('T-4.13 continue vers la mission en cours', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('dashboard-continue-button'));
    expect(expoRouter.__mockRouter.push).toHaveBeenCalledWith('/(app)/adventure/1/11/2');
  });

  // T-4.14 Le PotoBot reagit au toucher (animation)
  it('T-4.14 change la reaction apres tap', () => {
    renderScreen();
    expect(screen.getByTestId('dashboard-reaction').children.join('')).toContain('Bip bip');
    fireEvent.press(screen.getByTestId('dashboard-bot-touch'));
    expect(screen.getByTestId('dashboard-reaction').children.join('')).toContain('Haha');
  });
});
