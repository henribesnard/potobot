import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  ScoreResult,
  SerializableMissionDefinition,
  ValidationResult,
} from '@potobot/mission-engine';
import type { InitialLevel } from '../onboarding/types';
import { STORAGE_KEYS } from '../constants/storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export interface RegisterPayload {
  username: string;
  displayName: string;
  age?: number;
  parentEmail?: string;
  avatarId?: string;
  potobotName?: string;
  initialLevel?: InitialLevel;
}

export interface ApiProfile {
  potobotName: string;
  potobotSkinId: string;
  potobotHatId?: string | null;
  potobotGlassesId?: string | null;
  potobotAntennaId?: string | null;
  potobotColorHex?: string;
  initialLevel?: string;
}

export interface ApiProgressionRecord {
  id: string;
  userId: string;
  galaxyId: number;
  planetId: number;
  missionId: number;
  status: string;
  score: number;
  starsEarned: number;
  attempts: number;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiUser {
  id: string;
  username: string;
  displayName: string;
  avatarId: string;
  age?: number | null;
  level: number;
  xp: number;
  streakDays?: number;
  parentConsent?: boolean;
  limitedMode?: boolean;
  createdAt?: string;
  updatedAt?: string;
  profile?: ApiProfile | null;
}

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarId: string;
    age?: number;
    level: number;
    xp: number;
  };
  consent?: {
    required: boolean;
    granted: boolean;
    expiresAt: string | null;
  };
  limitedMode?: boolean;
  accessToken: string;
  refreshToken: string;
}

export interface ApiGalaxySummary {
  galaxyId: number;
  total: number;
  completed: number;
  percentage: number;
}

export interface ApiProgressionSummary {
  xp: number;
  level: number;
  streakDays: number;
  galaxies: ApiGalaxySummary[];
}

export interface InventoryApiItem {
  id: string;
  type: 'hat' | 'glasses' | 'antenna' | 'color' | 'expression' | 'dance' | 'background';
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedBy: string;
  previewUrl: string;
  unlocked: boolean;
  unlockCondition: string;
  rarityEffect: 'none' | 'glow';
}

export interface InventoryResponse {
  items: InventoryApiItem[];
  equipped: {
    hat: string | null;
    glasses: string | null;
    antenna: string | null;
    color: string;
    expression: string | null;
    dance: string | null;
    background: string | null;
  };
}

export interface AchievementApiRecord {
  id: string;
  unlockedAt: string;
  achievement: {
    code: string;
    title: string;
    description: string;
    iconUrl: string;
    xpReward: number;
  };
}

export interface WeeklyChallengeResponse {
  id: string;
  weekKey: string;
  title: string;
  description: string;
  skillId: string;
  durationMinutes: number;
  participationXp: number;
  completionXp: number;
  perfectXp: number;
  rankingEnabled: boolean;
}

export interface TeacherAuthResponse {
  teacher: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    schoolId: string;
  };
  license?: {
    type: string;
    expiry: string;
    expired: boolean;
    expiringSoon: boolean;
    mode: 'full' | 'readonly';
  };
  accessToken: string;
  refreshToken: string;
}

export interface TeacherClassSummary {
  id: string;
  name: string;
  gradeLevel: string;
  studentCount: number;
  assignmentCount: number;
}

export interface TeacherDashboardResponse {
  classId: string;
  totalStudents: number;
  averageProgress: number;
  averageLevel: number;
  studentsBlocked: string[];
  progressByGalaxy: Array<{ galaxyId: number; averageCompletion: number }>;
  competenceDistribution: Record<string, number>;
}

export interface MissionSubmitPayload {
  galaxyId: number;
  planetId: number;
  missionId: number;
  solution: Record<string, unknown>;
  timeSpent?: number;
  hintsUsed?: number;
}

export interface MissionSubmitResponse {
  success: boolean;
  validation: ValidationResult;
  score: ScoreResult;
  message?: string;
  progression?: {
    xpGained: number;
    totalXp: number;
    level: number;
    streakDays: number;
  };
}

type JsonLike = Record<string, unknown> | string[] | string | null;

function extractErrorMessage(data: JsonLike, fallback: string): string {
  if (typeof data === 'string') {
    return data;
  }

  if (Array.isArray(data)) {
    return data.join(', ');
  }

  if (data && typeof data.message === 'string') {
    return data.message;
  }

  if (data && Array.isArray(data.message)) {
    return data.message.join(', ');
  }

  return fallback;
}

async function parseResponse<T>(response: Response, fallbackError: string): Promise<T> {
  const text = await response.text();
  const json = text ? (JSON.parse(text) as JsonLike) : null;

  if (!response.ok) {
    throw new Error(extractErrorMessage(json, fallbackError));
  }

  return (json as T) ?? ({} as T);
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const accessToken = await AsyncStorage.getItem(STORAGE_KEYS.accessToken);
  if (!accessToken) {
    throw new Error('Session expiree, reconnecte-toi.');
  }

  return {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };
}

async function fetchWithAuth<T>(
  path: string,
  init: RequestInit,
  fallbackError: string,
): Promise<T> {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...authHeaders,
      ...(init.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  return parseResponse<T>(response, fallbackError);
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return parseResponse<AuthResponse>(response, 'Inscription impossible');
}

export async function login(username: string): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username }),
  });

  return parseResponse<AuthResponse>(response, 'Connexion impossible');
}

export async function sendParentConsent(userId: string, consentToken: string) {
  const response = await fetch(`${API_URL}/auth/parent-consent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ userId, consentToken }),
  });

  return parseResponse<{ message: string; limitedMode?: boolean }>(
    response,
    'Validation parentale impossible',
  );
}

export async function registerTeacher(payload: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  schoolCode: string;
}): Promise<TeacherAuthResponse> {
  const response = await fetch(`${API_URL}/auth/teacher/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseResponse<TeacherAuthResponse>(response, 'Inscription enseignant impossible');
}

export async function loginTeacher(email: string, password: string): Promise<TeacherAuthResponse> {
  const response = await fetch(`${API_URL}/auth/teacher/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  return parseResponse<TeacherAuthResponse>(response, 'Connexion enseignant impossible');
}

export async function teacherGetClasses(): Promise<TeacherClassSummary[]> {
  return fetchWithAuth<TeacherClassSummary[]>(
    '/teacher/classes',
    {
      method: 'GET',
    },
    'Impossible de charger les classes.',
  );
}

export async function teacherCreateClass(payload: {
  name: string;
  gradeLevel: string;
}): Promise<{ id: string; name: string; gradeLevel: string }> {
  return fetchWithAuth<{ id: string; name: string; gradeLevel: string }>(
    '/teacher/classes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    'Impossible de creer la classe.',
  );
}

export async function teacherGetDashboard(classId: string): Promise<TeacherDashboardResponse> {
  return fetchWithAuth<TeacherDashboardResponse>(
    `/teacher/classes/${classId}/dashboard`,
    {
      method: 'GET',
    },
    'Impossible de charger le dashboard enseignant.',
  );
}

export async function teacherGetAlerts(
  classId: string,
): Promise<Array<{ userId: string; reason: string }>> {
  return fetchWithAuth<Array<{ userId: string; reason: string }>>(
    `/teacher/classes/${classId}/alerts`,
    {
      method: 'GET',
    },
    'Impossible de charger les alertes.',
  );
}

export async function teacherGetStudents(classId: string): Promise<
  Array<{
    id: string;
    username: string;
    displayName: string;
    level: number;
    xp: number;
    completedMissions: number;
  }>
> {
  return fetchWithAuth<
    Array<{
      id: string;
      username: string;
      displayName: string;
      level: number;
      xp: number;
      completedMissions: number;
    }>
  >(
    `/teacher/classes/${classId}/students`,
    {
      method: 'GET',
    },
    'Impossible de charger les eleves.',
  );
}

export async function teacherAssign(
  classId: string,
  payload: {
    type: 'mission' | 'challenge';
    galaxyId?: number;
    planetId?: number;
    missionId?: number;
    targetStudents: string[];
    deadline?: string;
  },
) {
  return fetchWithAuth<{ id: string; notifiedStudents: string[] }>(
    `/teacher/classes/${classId}/assign`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    "Impossible d'assigner la mission.",
  );
}

export async function teacherClassReport(classId: string) {
  return fetchWithAuth<Record<string, unknown>>(
    `/teacher/classes/${classId}/report`,
    {
      method: 'GET',
    },
    'Impossible de charger le rapport de classe.',
  );
}

export async function teacherExportClassPdf(classId: string): Promise<Blob> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}/teacher/classes/${classId}/export/pdf`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Export PDF impossible.');
  }
  return response.blob();
}

export async function getMe(): Promise<ApiUser> {
  return fetchWithAuth<ApiUser>(
    '/users/me',
    {
      method: 'GET',
    },
    'Impossible de charger ton profil.',
  );
}

export async function getMyProgressions(): Promise<ApiProgressionRecord[]> {
  return fetchWithAuth<ApiProgressionRecord[]>(
    '/users/me/progression',
    {
      method: 'GET',
    },
    'Impossible de charger la progression.',
  );
}

export async function getProgressionSummary(): Promise<ApiProgressionSummary> {
  return fetchWithAuth<ApiProgressionSummary>(
    '/progression/summary',
    {
      method: 'GET',
    },
    'Impossible de charger le resume de progression.',
  );
}

export async function getInventory(): Promise<InventoryResponse> {
  return fetchWithAuth<InventoryResponse>(
    '/inventory',
    {
      method: 'GET',
    },
    "Impossible de charger l'inventaire.",
  );
}

export async function equipInventoryItem(itemId: string): Promise<InventoryResponse['equipped']> {
  const response = await fetchWithAuth<{
    message: string;
    equipped: InventoryResponse['equipped'];
  }>(
    '/inventory/equip',
    {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    },
    "Impossible d'equiper cet item.",
  );
  return response.equipped;
}

export async function getMyAchievements(): Promise<AchievementApiRecord[]> {
  return fetchWithAuth<AchievementApiRecord[]>(
    '/users/me/achievements',
    {
      method: 'GET',
    },
    'Impossible de charger les achievements.',
  );
}

export async function getCurrentChallenge(): Promise<WeeklyChallengeResponse> {
  return fetchWithAuth<WeeklyChallengeResponse>(
    '/challenges/current',
    {
      method: 'GET',
    },
    'Impossible de charger le defi hebdomadaire.',
  );
}

export async function deleteMyAccount(): Promise<void> {
  await fetchWithAuth<void>(
    '/users/me',
    {
      method: 'DELETE',
    },
    'Suppression du compte impossible.',
  );
}

export async function exportMyData(): Promise<Blob> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}/users/me/export`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Export des donnees impossible.');
  }

  return response.blob();
}

export async function getMissionDefinition(
  galaxyId: number,
  planetId: number,
  missionId: number,
): Promise<SerializableMissionDefinition> {
  return fetchWithAuth<SerializableMissionDefinition>(
    `/missions/${galaxyId}/${planetId}/${missionId}`,
    {
      method: 'GET',
    },
    'Impossible de charger la mission.',
  );
}

export async function submitMission(payload: MissionSubmitPayload): Promise<MissionSubmitResponse> {
  return fetchWithAuth<MissionSubmitResponse>(
    '/missions/submit',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    'Impossible de soumettre la mission.',
  );
}
