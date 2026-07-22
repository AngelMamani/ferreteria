import { create } from 'zustand'
import type { AuthUserDto } from '@application/dto/AuthDto.ts'

interface AuthState {
  user: AuthUserDto | null
  accessToken: string | null
  expiresAt: number | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  setSession: (user: AuthUserDto, accessToken: string, expiresAt: number) => void
  clearSession: () => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  expiresAt: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  setSession: (user, accessToken, expiresAt) =>
    set({
      user,
      accessToken,
      expiresAt,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    }),

  clearSession: () =>
    set({
      user: null,
      accessToken: null,
      expiresAt: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),
}))
