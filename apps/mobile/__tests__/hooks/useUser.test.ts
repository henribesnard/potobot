import { act, renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from '../../src/hooks/useUser';
import { getMe } from '../../src/services/api';

jest.mock('../../src/services/api', () => ({
  ...jest.requireActual('../../src/services/api'),
  getMe: jest.fn(),
}));

const mockedGetMe = getMe as jest.MockedFunction<typeof getMe>;

describe('useUser hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (AsyncStorage as { multiGet: jest.Mock }).multiGet.mockResolvedValue([
      ['potobot.user.profileCache', null],
      ['potobot.auth.user', null],
    ]);

    mockedGetMe.mockResolvedValue({
      id: 'u-1',
      username: 'luna',
      displayName: 'Luna',
      avatarId: 'bolt',
      level: 2,
      xp: 250,
      streakDays: 3,
      createdAt: '2026-01-10T10:00:00.000Z',
      profile: {
        potobotName: 'Bolt',
        potobotSkinId: 'default',
      },
    });
  });

  // T-4.43 useUser() charge le profil utilisateur
  it('T-4.43 charge le profil utilisateur', async () => {
    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user?.displayName).toBe('Luna');
    expect(mockedGetMe).toHaveBeenCalledTimes(1);
  });

  // T-4.44 useUser() met a jour le niveau apres un gain d'XP
  it('T-4.44 met a jour niveau et XP apres refresh', async () => {
    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    mockedGetMe.mockResolvedValue({
      id: 'u-1',
      username: 'luna',
      displayName: 'Luna',
      avatarId: 'bolt',
      level: 3,
      xp: 680,
      streakDays: 4,
      createdAt: '2026-01-10T10:00:00.000Z',
      profile: {
        potobotName: 'Bolt',
        potobotSkinId: 'default',
      },
    });

    await act(async () => {
      await result.current.refreshUser();
    });

    expect(result.current.level).toBe(3);
    expect(result.current.xp).toBe(680);
  });

  // T-4.45 useUser() calcule correctement le streak
  it('T-4.45 expose correctement le streak', async () => {
    const { result } = renderHook(() => useUser());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.streakDays).toBe(3);
  });
});
