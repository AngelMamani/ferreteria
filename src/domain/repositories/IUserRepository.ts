import type { User } from '@domain/entities/User.ts'
import type { UserRole } from '@domain/enums/UserRole.ts'

export interface CreateUserData {
  nombre: string
  email: string
  rol: UserRole
}

export interface UpdateUserData {
  nombre: string
  rol: UserRole
  activo: boolean
}

export interface IUserRepository {
  getAll(): Promise<User[]>
  getById(id: string): Promise<User | null>
  emailExists(email: string, excludeId?: string): Promise<boolean>
  createProfile(id: string, data: CreateUserData): Promise<User>
  update(id: string, data: UpdateUserData): Promise<User>
}
