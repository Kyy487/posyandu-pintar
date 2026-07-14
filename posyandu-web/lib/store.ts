import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
}

interface State {
  token: string | null;
  user: User | null;
  role: string | null;
  profile: any | null;
  setAuth: (token: string, user: User, role: string, profile: any) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<State>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      role: null,
      profile: null,
      setAuth: (token, user, role, profile) => set({ token, user, role, profile }),
      clearAuth: () => set({ token: null, user: null, role: null, profile: null }),
    }),
    {
      name: 'posyandu-auth-storage',
    }
  )
);
