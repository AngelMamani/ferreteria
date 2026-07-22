import type { User } from '@domain/entities/User.ts'
import type { Email } from '@domain/value-objects/Email.ts'
import type { Password } from '@domain/value-objects/Password.ts'

export interface AuthSession {
  user: User
  accessToken: string
  refreshToken: string
  expiresAt: number
}

export interface IAuthRepository {
  login(email: Email, password: Password): Promise<AuthSession>
  logout(): Promise<void>
  refreshSession(refreshToken: string): Promise<AuthSession>
  validateAccessToken(token: string): Promise<User | null>
  restoreSession(): Promise<AuthSession | null>
  subscribeToAuthChanges(callback: (session: AuthSession | null) => void): () => void
  waitForAuthReady(): Promise<void>
}
