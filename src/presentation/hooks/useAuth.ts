import { useCallback } from 'react'
import { DomainError, RateLimitError } from '@domain/errors/DomainErrors.ts'
import type { LoginRequestDto } from '@application/dto/AuthDto.ts'
import { container } from '@infrastructure/di/container.ts'
import { useAuthStore } from '@presentation/store/authStore.ts'

export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    setSession,
    clearSession,
    setLoading,
    setError,
  } = useAuthStore()

  const login = useCallback(
    async (credentials: LoginRequestDto) => {
      setLoading(true)
      setError(null)

      try {
        const response = await container.loginUseCase.execute(credentials)
        setSession(response.user, response.accessToken, response.expiresAt)
        return response
      } catch (err) {
        const isSilentWait =
          err instanceof RateLimitError &&
          (err.message.includes('Espere') || err.message.includes('volver a intentar'))

        if (!isSilentWait) {
          const message =
            err instanceof DomainError
              ? err.message
              : 'Error inesperado al iniciar sesión'
          setError(message)
        }

        throw err
      }
    },
    [setSession, setLoading, setError],
  )

  const logout = useCallback(async () => {
    try {
      await container.logoutUseCase.execute()
    } finally {
      clearSession()
    }
  }, [clearSession])

  const hasPermission = useCallback(
    (permission: string) => {
      if (!user) return false
      return container.authorizationService.hasPermission(
        user.rol as import('@domain/enums/UserRole.ts').UserRole,
        permission,
      )
    },
    [user],
  )

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    hasPermission,
  }
}
