import type { IAuthRepository } from '@domain/repositories/IAuthRepository.ts'
import type { ISessionStorage, ITokenService } from '@application/ports/SecurityPorts.ts'
import type { SessionDto } from '@application/dto/AuthDto.ts'
import { mapSessionToSessionDto } from '@application/mappers/AuthMapper.ts'

export class GetSessionUseCase {
  private readonly authRepository: IAuthRepository
  private readonly sessionStorage: ISessionStorage
  private readonly tokenService: ITokenService

  constructor(
    authRepository: IAuthRepository,
    sessionStorage: ISessionStorage,
    tokenService: ITokenService,
  ) {
    this.authRepository = authRepository
    this.sessionStorage = sessionStorage
    this.tokenService = tokenService
  }

  async execute(): Promise<SessionDto | null> {
    await this.authRepository.waitForAuthReady()

    let session = this.sessionStorage.getSession()

    if (!session) {
      session = await this.authRepository.restoreSession()
      if (session) {
        this.sessionStorage.saveSession(session)
      }
    }

    if (!session) {
      return null
    }

    if (this.tokenService.isTokenExpired(session.expiresAt)) {
      try {
        session = await this.authRepository.refreshSession(session.refreshToken)
        this.sessionStorage.saveSession(session)
      } catch {
        this.sessionStorage.clearSession()
        return null
      }
    }

    const user = await this.authRepository.validateAccessToken(session.accessToken)

    if (!user) {
      this.sessionStorage.clearSession()
      return null
    }

    return mapSessionToSessionDto(session)
  }
}
