export class DomainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DomainError'
  }
}

export class AuthenticationError extends DomainError {
  constructor(message = 'Credenciales inválidas') {
    super(message)
    this.name = 'AuthenticationError'
  }
}

export class AuthorizationError extends DomainError {
  constructor(message = 'No tiene permisos para realizar esta acción') {
    super(message)
    this.name = 'AuthorizationError'
  }
}

export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class RateLimitError extends DomainError {
  constructor(
    message = 'Demasiados intentos. Intente nuevamente más tarde',
  ) {
    super(message)
    this.name = 'RateLimitError'
  }
}
