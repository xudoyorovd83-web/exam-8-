'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User, LoginCredentials, RegisterData, AuthResponse } from '@/types';
import { authService } from '@/services/auth.service';
import { storeAuth, clearAuth, getStoredUser, getStoredToken, getDashboardRoute } from '@/store/authStore';
import toast from 'react-hot-toast';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = getStoredUser();
    const token = getStoredToken();
    if (storedUser && token) setUser(storedUser);
    setIsLoading(false);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response: AuthResponse = await authService.login(credentials);
      storeAuth(response.user, response.accessToken, response.refreshToken);
      setUser(response.user);
      toast.success(`Welcome back, ${response.user.fullName.split(' ')[0]}!`);
      router.push(getDashboardRoute(response.user.role));
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response: AuthResponse = await authService.register(data);
      storeAuth(response.user, response.accessToken, response.refreshToken);
      setUser(response.user);
      toast.success('Account created successfully! Welcome aboard.');
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Token may be expired
    } finally {
      clearAuth();
      setUser(null);
      router.push('/login');
      toast.success('Logged out successfully');
    }
  }, [router]);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    const token = getStoredToken();
    const refreshToken = localStorage.getItem('refreshToken');
    if (token && refreshToken) {
      storeAuth(updatedUser, token, refreshToken);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
