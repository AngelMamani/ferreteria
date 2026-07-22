import type { ITokenService } from '@application/ports/SecurityPorts.ts'
import { SECURITY_CONFIG } from '@shared/constants/security.constants.ts'

function encodePayload(payload: Record<string, unknown>): string {
  return btoa(JSON.stringify(payload))
}

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    return JSON.parse(atob(parts[1]!)) as Record<string, unknown>
  } catch {
    return null
  }
}

export class TokenService implements ITokenService {
  getTokenExpiryMs(): number {
    return Date.now() + SECURITY_CONFIG.TOKEN_EXPIRY_HOURS * 60 * 60 * 1000
  }

  generateAccessToken(userId: string, role: string): string {
    const header = encodePayload({ alg: 'HS256', typ: 'JWT' })
    const payload = encodePayload({
      sub: userId,
      role,
      iat: Date.now(),
      exp: this.getTokenExpiryMs(),
      type: 'access',
    })
    const signature = encodePayload({ sig: `${userId}-${Date.now()}` })
    return `${header}.${payload}.${signature}`
  }

  generateRefreshToken(userId: string): string {
    const header = encodePayload({ alg: 'HS256', typ: 'JWT' })
    const payload = encodePayload({
      sub: userId,
      iat: Date.now(),
      exp: Date.now() + SECURITY_CONFIG.REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
      type: 'refresh',
    })
    const signature = encodePayload({ sig: `refresh-${userId}-${Date.now()}` })
    return `${header}.${payload}.${signature}`
  }

  isTokenExpired(expiresAt: number): boolean {
    return Date.now() >= expiresAt
  }

  extractUserId(token: string): string | null {
    const payload = decodePayload(token)
    if (!payload || typeof payload.sub !== 'string') return null
    return payload.sub
  }
}
