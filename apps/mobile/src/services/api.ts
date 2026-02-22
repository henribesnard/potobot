import type { InitialLevel } from '../onboarding/types';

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
  accessToken: string;
  refreshToken: string;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    const message = typeof data?.message === 'string' ? data.message : 'Inscription impossible';
    throw new Error(message);
  }

  return data as AuthResponse;
}

export async function login(username: string): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username }),
  });

  const data = await response.json();
  if (!response.ok) {
    const message = typeof data?.message === 'string' ? data.message : 'Connexion impossible';
    throw new Error(message);
  }

  return data as AuthResponse;
}

export async function sendParentConsent(userId: string, consentToken: string) {
  const response = await fetch(`${API_URL}/auth/parent-consent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ userId, consentToken }),
  });

  const data = await response.json();
  if (!response.ok) {
    const message =
      typeof data?.message === 'string' ? data.message : 'Validation parentale impossible';
    throw new Error(message);
  }

  return data as { message: string };
}
