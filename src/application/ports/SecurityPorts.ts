import type { AuthSession } from '@domain/repositories/IAuthRepository.ts'

export interface ISessionStorage {
  saveSession(session: AuthSession): void
  getSession(): AuthSession | null
  clearSession(): void
}

export interface ITokenService {
  generateAccessToken(userId: string, role: string): string
  generateRefreshToken(userId: string): string
  getTokenExpiryMs(): number
  isTokenExpired(expiresAt: number): boolean
  extractUserId(token: string): string | null
}

export interface LoginAttemptStatus {
  canAttempt: boolean
  remainingAttempts: number
  maxAttempts: number
  remainingLockMs: number
  lockoutLevel: number
  isGlobalLock: boolean
  isAccountLock: boolean
  minDelayMs: number
}

export interface IRateLimiter {
  getLoginStatus(email: string): LoginAttemptStatus
  canAttemptLogin(email: string): boolean
  recordFailedAttempt(email: string): LoginAttemptStatus
  resetLoginAttempts(email: string): void
  getRemainingLockTimeMs(email: string): number
}
