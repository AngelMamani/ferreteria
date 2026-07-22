import { ValidationError } from '@domain/errors/DomainErrors.ts'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class Email {
  readonly value: string

  private constructor(value: string) {
    this.value = value
  }

  static create(value: string): Email {
    const normalized = value.trim().toLowerCase()

    if (!normalized) {
      throw new ValidationError('El correo electrónico es obligatorio')
    }

    if (!EMAIL_REGEX.test(normalized)) {
      throw new ValidationError('El formato del correo electrónico no es válido')
    }

    if (normalized.length > 254) {
      throw new ValidationError('El correo electrónico es demasiado largo')
    }

    return new Email(normalized)
  }

  equals(other: Email): boolean {
    return this.value === other.value
  }
}
