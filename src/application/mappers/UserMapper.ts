import type { User } from '@domain/entities/User.ts'
import type { UserDto } from '@application/dto/UserDto.ts'

export function mapUserToDto(user: User): UserDto {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    activo: user.activo,
    iniciales: user.iniciales,
  }
}
