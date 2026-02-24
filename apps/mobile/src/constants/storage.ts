export const STORAGE_KEYS = {
  accessToken: 'potobot.auth.accessToken',
  refreshToken: 'potobot.auth.refreshToken',
  user: 'potobot.auth.user',
  userProfileCache: 'potobot.user.profileCache',
  teacherAccessToken: 'potobot.teacher.accessToken',
  teacherRefreshToken: 'potobot.teacher.refreshToken',
  teacherProfile: 'potobot.teacher.profile',
  progressionCache: 'potobot.progression.cache',
  progressionSummaryCache: 'potobot.progression.summaryCache',
  rlMazeCache: 'potobot.rl.mazes',
  onboardingCompleted: 'potobot.onboarding.completed',
  introSeen: 'potobot.onboarding.introSeen',
} as const;
