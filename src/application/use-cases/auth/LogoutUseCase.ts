import type { IAuthRepository } from '@domain/repositories/IAuthRepository.ts'
import type { ISessionStorage } from '@application/ports/SecurityPorts.ts'

export class LogoutUseCase {
  private readonly authRepository: IAuthRepository
  private readonly sessionStorage: ISessionStorage

  constructor(authRepository: IAuthRepository, sessionStorage: ISessionStorage) {
    this.authRepository = authRepository
    this.sessionStorage = sessionStorage
  }

  async execute(): Promise<void> {
    await this.authRepository.logout()
    this.sessionStorage.clearSession()
  }
}
