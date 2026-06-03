'use client';

import { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}

function getStoredAuth(): AuthState {
  if (typeof window === 'undefined') return { user: null, accessToken: null, refreshToken: null };
  try {
    return {
      user: JSON.parse(localStorage.getItem('user') || 'null'),
      accessToken: localStorage.getItem('accessToken'),
      refreshToken: localStorage.getItem('refreshToken'),
    };
  } catch {
    return { user: null, accessToken: null, refreshToken: null };
  }
}

export function storeAuth(user: User, accessToken: string, refreshToken: string) {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
}

export function clearAuth() {
  localStorage.removeItem('user');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

export function getStoredUser(): User | null {
  return getStoredAuth().user;
}

export function getStoredToken(): string | null {
  return getStoredAuth().accessToken;
}

export function isAuthenticated(): boolean {
  return !!getStoredToken();
}

export function getDashboardRoute(role: string): string {
  switch (role) {
    case 'ADMIN': return '/admin';
    case 'DOCTOR': return '/doctor/dashboard';
    case 'PATIENT': return '/dashboard';
    default: return '/login';
  }
}
