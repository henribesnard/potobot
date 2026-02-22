import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '@potobot/ui';
import ProfileScreen from '../../app/(app)/profile/index';
import { useProgression } from '../../src/hooks/useProgression';
import { useUser } from '../../src/hooks/useUser';
import { deleteMyAccount } from '../../src/services/api';

jest.mock('../../src/hooks/useUser', () => ({
  useUser: jest.fn(),
}));

jest.mock('../../src/hooks/useProgression', () => ({
  useProgression: jest.fn(),
}));

jest.mock('../../src/services/api', () => ({
  ...jest.requireActual('../../src/services/api'),
  deleteMyAccount: jest.fn(),
}));

const mockedUseUser = useUser as jest.MockedFunction<typeof useUser>;
const mockedUseProgression = useProgression as jest.MockedFunction<typeof useProgression>;
const mockedDeleteMyAccount = deleteMyAccount as jest.MockedFunction<typeof deleteMyAccount>;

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
      <ProfileScreen />
    </ThemeProvider>,
  );
}

describe('Profile screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseUser.mockReturnValue({
      user: {
        id: 'u-1',
        username: 'luna',
        displayName: 'Luna',
        avatarId: 'bolt',
        level: 4,
        xp: 1200,
        streakDays: 6,
        createdAt: '2026-01-02T10:00:00.000Z',
        profile: {
          potobotName: 'Bolt',
          potobotSkinId: 'default',
          potobotColorHex: '#5B7CFF',
        },
      },
      isLoading: false,
      error: null,
      level: 4,
      xp: 1200,
      streakDays: 6,
      levelProgress: {
        currentLevelXp: 0,
        xpForNextLevel: 800,
        totalXp: 1200,
      },
      refreshUser: jest.fn(),
    });

    mockedUseProgression.mockReturnValue({
      isLoading: false,
      error: null,
      summary: null,
      nextMission: null,
      stats: {
        completedMissions: 8,
        totalMissions: 40,
        totalStars: 19,
        estimatedPlayMinutes: 96,
        masteredSkills: ['sequence', 'conditions'],
      },
      refreshProgression: jest.fn(),
      getMissionState: jest.fn(),
      getMissionStars: jest.fn(),
      getPlanetState: jest.fn(),
      getPlanetCompletion: jest.fn(),
      getPlanetProgressCount: jest.fn(),
      getGalaxyProgress: jest.fn(),
      isGalaxyUnlocked: jest.fn(),
    });

    mockedDeleteMyAccount.mockResolvedValue();
  });

  // T-4.33 Le profil affiche le pseudo et l'avatar
  it('T-4.33 affiche pseudo et avatar', () => {
    renderScreen();
    expect(screen.getByTestId('profile-pseudo').children.join('')).toContain('Luna');
    expect(screen.getByTestId('profile-avatar')).toBeTruthy();
  });

  // T-4.34 Le profil affiche le niveau et l'XP total
  it('T-4.34 affiche niveau et XP', () => {
    renderScreen();
    expect(screen.getByTestId('profile-level')).toBeTruthy();
    expect(screen.getByText('0/800 XP')).toBeTruthy();
  });

  // T-4.35 Le profil affiche les statistiques de progression
  it('T-4.35 affiche les statistiques', () => {
    renderScreen();
    expect(screen.getByTestId('profile-stats-missions').children.join('')).toContain('8/40');
    expect(screen.getByTestId('profile-stats-stars').children.join('')).toContain('19');
    expect(screen.getByTestId('profile-stats-time').children.join('')).toContain('96');
  });

  // T-4.36 Le bouton deconnexion efface le token et redirige vers le login
  it('T-4.36 deconnecte et redirige vers login', async () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('profile-logout-button'));

    await waitFor(() => {
      expect((AsyncStorage as { multiRemove: jest.Mock }).multiRemove).toHaveBeenCalled();
      expect(expoRouter.__mockRouter.replace).toHaveBeenCalledWith('/(auth)/login');
    });
  });

  // T-4.37 Le bouton supprimer le compte demande une double confirmation
  it('T-4.37 demande une double confirmation', () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('profile-delete-button'));

    expect(screen.getByTestId('profile-delete-hint')).toBeTruthy();
    expect(mockedDeleteMyAccount).not.toHaveBeenCalled();
  });

  // T-4.38 Apres suppression, l'utilisateur est redirige vers l'onboarding
  it('T-4.38 supprime le compte et redirige onboarding', async () => {
    renderScreen();
    fireEvent.press(screen.getByTestId('profile-delete-button'));
    fireEvent.press(screen.getByTestId('profile-delete-button'));

    await waitFor(() => {
      expect(mockedDeleteMyAccount).toHaveBeenCalled();
      expect(expoRouter.__mockRouter.replace).toHaveBeenCalledWith('/onboarding/welcome');
    });
  });
});
