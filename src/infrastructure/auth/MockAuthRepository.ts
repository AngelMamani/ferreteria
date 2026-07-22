import { User } from '@domain/entities/User.ts'
import { UserRole } from '@domain/enums/UserRole.ts'
import { AuthenticationError } from '@domain/errors/DomainErrors.ts'
import type {
  AuthSession,
  IAuthRepository,
} from '@domain/repositories/IAuthRepository.ts'
import type { Email } from '@domain/value-objects/Email.ts'
import type { Password } from '@domain/value-objects/Password.ts'
import type { ITokenService } from '@application/ports/SecurityPorts.ts'

interface MockUserRecord {
  id: string
  nombre: string
  email: string
  passwordHash: string
  rol: import('@domain/enums/UserRole.ts').UserRole
  activo: boolean
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

const MOCK_USERS: MockUserRecord[] = [
  {
    id: 'usr-001',
    nombre: 'Administrador General',
    email: 'admin@ferreteria.com',
    passwordHash: '',
    rol: UserRole.Admin,
    activo: true,
  },
  {
    id: 'usr-002',
    nombre: 'Carlos Mendoza',
    email: 'cajero@ferreteria.com',
    passwordHash: '',
    rol: UserRole.Cajero,
    activo: true,
  },
  {
    id: 'usr-003',
    nombre: 'María López',
    email: 'almacen@ferreteria.com',
    passwordHash: '',
    rol: UserRole.Almacen,
    activo: true,
  },
]

let usersInitialized = false

async function initializeMockUsers(): Promise<MockUserRecord[]> {
  if (usersInitialized) return MOCK_USERS

  MOCK_USERS[0]!.passwordHash = await hashPassword('Admin123!')
  MOCK_USERS[1]!.passwordHash = await hashPassword('Cajero123!')
  MOCK_USERS[2]!.passwordHash = await hashPassword('Almacen123!')
  usersInitialized = true

  return MOCK_USERS
}

export class MockAuthRepository implements IAuthRepository {
  private readonly tokenService: ITokenService
  private activeSessions = new Map<string, string>()

  constructor(tokenService: ITokenService) {
    this.tokenService = tokenService
  }

  async login(email: Email, password: Password): Promise<AuthSession> {
    const users = await initializeMockUsers()
    const inputHash = await hashPassword(password.value)

    const record = users.find(
      (u) => u.email === email.value && u.activo,
    )

    if (!record || record.passwordHash !== inputHash) {
      throw new AuthenticationError()
    }

    const user = User.create({
      id: record.id,
      nombre: record.nombre,
      email: record.email,
      rol: record.rol,
      activo: record.activo,
    })

    const accessToken = this.tokenService.generateAccessToken(user.id, user.rol)
    const refreshToken = this.tokenService.generateRefreshToken(user.id)
    const expiresAt = this.tokenService.getTokenExpiryMs()

    this.activeSessions.set(accessToken, user.id)

    return { user, accessToken, refreshToken, expiresAt }
  }

  async logout(): Promise<void> {
    this.activeSessions.clear()
  }

  async refreshSession(refreshToken: string): Promise<AuthSession> {
    const userId = this.tokenService.extractUserId(refreshToken)
    if (!userId) throw new AuthenticationError('Sesión expirada')

    const users = await initializeMockUsers()
    const record = users.find((u) => u.id === userId && u.activo)
    if (!record) throw new AuthenticationError('Sesión expirada')

    const user = User.reconstitute({
      id: record.id,
      nombre: record.nombre,
      email: record.email,
      rol: record.rol,
      activo: record.activo,
    })

    const accessToken = this.tokenService.generateAccessToken(user.id, user.rol)
    const newRefreshToken = this.tokenService.generateRefreshToken(user.id)
    const expiresAt = this.tokenService.getTokenExpiryMs()

    this.activeSessions.set(accessToken, user.id)

    return {
      user,
      accessToken,
      refreshToken: newRefreshToken,
      expiresAt,
    }
  }

  async validateAccessToken(token: string): Promise<User | null> {
    const userId = this.tokenService.extractUserId(token)
    if (!userId) return null

    const users = await initializeMockUsers()
    const record = users.find((u) => u.id === userId && u.activo)
    if (!record) return null

    return User.reconstitute({
      id: record.id,
      nombre: record.nombre,
      email: record.email,
      rol: record.rol,
      activo: record.activo,
    })
  }

  async restoreSession(): Promise<AuthSession | null> {
    return null
  }

  subscribeToAuthChanges(
    callback: (session: AuthSession | null) => void,
  ): () => void {
    callback(null)
    return () => undefined
  }

  async waitForAuthReady(): Promise<void> {
    return Promise.resolve()
  }
}
