import { Email } from '@domain/value-objects/Email.ts'
import { Password } from '@domain/value-objects/Password.ts'
import { AuthenticationError, RateLimitError } from '@domain/errors/DomainErrors.ts'
import type { IAuthRepository } from '@domain/repositories/IAuthRepository.ts'
import type { IRateLimiter, ISessionStorage } from '@application/ports/SecurityPorts.ts'
import type { LoginRequestDto, AuthResponseDto } from '@application/dto/AuthDto.ts'
import { mapSessionToAuthResponse } from '@application/mappers/AuthMapper.ts'
import { SECURITY_CONFIG } from '@shared/constants/security.constants.ts'
import { formatDurationMs, sleep } from '@shared/utils/security.ts'

function buildLockoutMessage(email: string, rateLimiter: IRateLimiter): string {
  const status = rateLimiter.getLoginStatus(email)

  if (status.isGlobalLock) {
    return `Acceso bloqueado por actividad sospechosa en este equipo. Intente en ${formatDurationMs(status.remainingLockMs)}.`
  }

  if (status.isAccountLock) {
    return `Demasiados intentos no autorizados. Acceso bloqueado por ${formatDurationMs(status.remainingLockMs)}.`
  }

  if (status.minDelayMs > 0) {
    return `Espere ${formatDurationMs(status.minDelayMs)} antes de volver a intentar.`
  }

  return 'Acceso temporalmente bloqueado por seguridad.'
}

export class LoginUseCase {
  private readonly authRepository: IAuthRepository
  private readonly sessionStorage: ISessionStorage
  private readonly rateLimiter: IRateLimiter

  constructor(
    authRepository: IAuthRepository,
    sessionStorage: ISessionStorage,
    rateLimiter: IRateLimiter,
  ) {
    this.authRepository = authRepository
    this.sessionStorage = sessionStorage
    this.rateLimiter = rateLimiter
  }

  async execute(request: LoginRequestDto): Promise<AuthResponseDto> {
    if (request.trap?.trim()) {
      await sleep(SECURITY_CONFIG.FAILED_LOGIN_DELAY_MS)
      this.rateLimiter.recordFailedAttempt(request.email)
      throw new AuthenticationError(SECURITY_CONFIG.HONEYPOT_TRIGGERED_ERROR)
    }

    const email = Email.create(request.email)
    const password = Password.createForLogin(request.password)
    const normalizedEmail = email.value.toLowerCase()

    if (!this.rateLimiter.canAttemptLogin(normalizedEmail)) {
      throw new RateLimitError(buildLockoutMessage(normalizedEmail, this.rateLimiter))
    }

    try {
      const session = await this.authRepository.login(email, password)
      this.rateLimiter.resetLoginAttempts(normalizedEmail)
      this.sessionStorage.saveSession(session)
      return mapSessionToAuthResponse(session)
    } catch (error) {
      await sleep(SECURITY_CONFIG.FAILED_LOGIN_DELAY_MS)

      if (error instanceof RateLimitError) {
        throw error
      }

      if (error instanceof AuthenticationError) {
        if (error.message === 'Usuario desactivado') {
          throw error
        }

        this.rateLimiter.recordFailedAttempt(normalizedEmail)

        const status = this.rateLimiter.getLoginStatus(normalizedEmail)

        if (!status.canAttempt) {
          throw new RateLimitError(buildLockoutMessage(normalizedEmail, this.rateLimiter))
        }

        if (status.remainingAttempts <= 1) {
          throw new AuthenticationError(
            `${SECURITY_CONFIG.GENERIC_AUTH_ERROR} Último intento antes del bloqueo.`,
          )
        }

        throw new AuthenticationError(
          `${SECURITY_CONFIG.GENERIC_AUTH_ERROR} Intentos restantes: ${status.remainingAttempts}.`,
        )
      }

      throw error
    }
  }
}
