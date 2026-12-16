import { apiFetch, ApiError } from '@/shared/api';
import type { User } from '../model/types';

type Credentials = { email: string; password: string };

export function login(credentials: Credentials): Promise<User> {
  return apiFetch<User>('/api/v1/auth/login', { method: 'POST', body: credentials });
}

export function register(credentials: Credentials): Promise<User> {
  return apiFetch<User>('/api/v1/auth/register', { method: 'POST', body: credentials });
}

export function logout(): Promise<void> {
  return apiFetch('/api/v1/auth/logout', { method: 'POST' });
}

function fetchMe(): Promise<User> {
  return apiFetch<User>('/api/v1/me');
}

function isUnauthorised(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/**
 * Returns the signed-in user, or null when nobody is signed in. An expired access cookie is
 * renewed once with the refresh cookie. Other failures (network, 5xx) are thrown, so the caller
 * can show an error instead of wrongly sending the person to the login page.
 */
export async function loadSession(): Promise<User | null> {
  try {
    return await fetchMe();
  } catch (error) {
    if (!isUnauthorised(error)) throw error;
  }
  try {
    await apiFetch('/api/v1/auth/refresh', { method: 'POST' });
    return await fetchMe();
  } catch (error) {
    if (isUnauthorised(error)) return null;
    throw error;
  }
}
