import { create } from 'zustand';
import { User, UserRole } from '../types/auth.js';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  setAuth: (user: User, accessToken: string) => void;
  clearAuth: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setInitialized: (initialized: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
  setAuth: (user: User, accessToken: string) =>
    set({
      user,
      accessToken,
      isAuthenticated: true,
      error: null,
      isLoading: false,
    }),
  clearAuth: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      error: null,
      isLoading: false,
    }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error }),
  setInitialized: (initialized: boolean) => set({ isInitialized: initialized }),
}));

export const getRoleDashboardPath = (role: UserRole): string => {
  switch (role) {
    case 'STUDENT':
      return '/student/overview';
    case 'TEACHER':
      return '/teacher/overview';
    case 'ADMIN':
      return '/admin/overview';
    default:
      return '/';
  }
};
