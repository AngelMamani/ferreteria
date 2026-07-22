import { User } from '@domain/entities/User.ts'
import type { AuthSession } from '@domain/repositories/IAuthRepository.ts'
import type { ISessionStorage } from '@application/ports/SecurityPorts.ts'
import { SECURITY_CONFIG } from '@shared/constants/security.constants.ts'

interface StoredSession {
  user: {
    id: string
    nombre: string
    email: string
    rol: import('@domain/enums/UserRole.ts').UserRole
    activo: boolean
  }
  accessToken: string
  refreshToken: string
  expiresAt: number
}

export class SessionStorageAdapter implements ISessionStorage {
  saveSession(session: AuthSession): void {
    const data: StoredSession = {
      user: session.user.toPlainObject(),
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      expiresAt: session.expiresAt,
    }
    sessionStorage.setItem(SECURITY_CONFIG.SESSION_STORAGE_KEY, JSON.stringify(data))
  }

  getSession(): AuthSession | null {
    try {
      const raw = sessionStorage.getItem(SECURITY_CONFIG.SESSION_STORAGE_KEY)
      if (!raw) return null

      const data = JSON.parse(raw) as StoredSession

      return {
        user: User.reconstitute(data.user),
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt: data.expiresAt,
      }
    } catch {
      this.clearSession()
      return null
    }
  }

  clearSession(): void {
    sessionStorage.removeItem(SECURITY_CONFIG.SESSION_STORAGE_KEY)
  }
}
