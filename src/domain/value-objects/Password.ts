import { ValidationError } from '@domain/errors/DomainErrors.ts'

export class Password {
  readonly value: string

  private constructor(value: string) {
    this.value = value
  }

  static create(value: string): Password {
    if (!value) {
      throw new ValidationError('La contraseña es obligatoria')
    }

    if (value.length < 8) {
      throw new ValidationError('La contraseña debe tener al menos 8 caracteres')
    }

    if (value.length > 128) {
      throw new ValidationError('La contraseña es demasiado larga')
    }

    return new Password(value)
  }

  static createForLogin(value: string): Password {
    if (!value) {
      throw new ValidationError('La contraseña es obligatoria')
    }

    return new Password(value)
  }
}
