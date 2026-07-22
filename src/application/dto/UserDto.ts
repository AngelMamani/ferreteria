import type { UserRole } from '@domain/enums/UserRole.ts'

export interface UserDto {
  id: string
  nombre: string
  email: string
  rol: UserRole
  activo: boolean
  iniciales: string
}

export interface UserSummaryDto {
  total: number
  activos: number
  inactivos: number
  porRol: Record<UserRole, number>
}

export interface CreateUserRequestDto {
  nombre: string
  email: string
  password: string
  rol: UserRole
}

export interface UpdateUserRequestDto {
  nombre: string
  rol: UserRole
  activo: boolean
  actorUserId: string
}
