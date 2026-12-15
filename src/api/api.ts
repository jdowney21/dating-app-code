const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export interface Match {
  id: number;
  name: string;
  bio: string;
}

export interface CurrentUser {
  id: number;
  name: string;
  isPremium: boolean;
}

export interface Vibe {
  id: number;
  matchId: number;
  senderId: number;
  recipientId: number;
  message: string;
  isPublic: boolean;
  createdAt: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!response.ok) {
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function getMatches() {
  return request<Match[]>('/matches');
}

export function getCurrentUser() {
  return request<CurrentUser>('/users/me');
}

export function getVibes(recipientId?: number) {
  const query = recipientId !== undefined ? `?recipientId=${recipientId}` : '';
  return request<Vibe[]>(`/vibe${query}`);
}

export function askCoach(message: string, premium: boolean, vibeHistory?: string[]) {
  return request<{ advice: string }>('/coach', {
    method: 'POST',
    body: JSON.stringify({ message, premium, vibeHistory }),
  });
}
