import type { UserRole } from '@domain/enums/UserRole.ts'

export interface UserProps {
  id: string
  nombre: string
  email: string
  rol: UserRole
  activo: boolean
}

export class User {
  readonly id: string
  readonly nombre: string
  readonly email: string
  readonly rol: UserRole
  readonly activo: boolean

  private constructor(props: UserProps) {
    this.id = props.id
    this.nombre = props.nombre
    this.email = props.email
    this.rol = props.rol
    this.activo = props.activo
  }

  static create(props: UserProps): User {
    if (!props.nombre.trim()) {
      throw new Error('El nombre del usuario es obligatorio')
    }

    return new User(props)
  }

  static reconstitute(props: UserProps): User {
    return new User(props)
  }

  get iniciales(): string {
    return this.nombre
      .split(' ')
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('')
  }

  toPlainObject(): UserProps {
    return {
      id: this.id,
      nombre: this.nombre,
      email: this.email,
      rol: this.rol,
      activo: this.activo,
    }
  }
}
