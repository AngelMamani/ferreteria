import type { AuthSession } from '@domain/repositories/IAuthRepository.ts'
import type { User } from '@domain/entities/User.ts'
import type {
  AuthResponseDto,
  AuthUserDto,
  SessionDto,
} from '@application/dto/AuthDto.ts'

export function mapUserToDto(user: User): AuthUserDto {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    iniciales: user.iniciales,
  }
}

export function mapSessionToAuthResponse(session: AuthSession): AuthResponseDto {
  return {
    user: mapUserToDto(session.user),
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    expiresAt: session.expiresAt,
  }
}

export function mapSessionToSessionDto(session: AuthSession): SessionDto {
  return {
    user: mapUserToDto(session.user),
    accessToken: session.accessToken,
    expiresAt: session.expiresAt,
  }
}
