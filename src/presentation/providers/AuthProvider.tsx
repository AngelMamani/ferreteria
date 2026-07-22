import { useEffect } from 'react'
import { container } from '@infrastructure/di/container.ts'
import { useAuthStore } from '@presentation/store/authStore.ts'
import { mapUserToDto } from '@application/mappers/AuthMapper.ts'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setSession, clearSession, setLoading } = useAuthStore()

  useEffect(() => {
    let mounted = true
    let unsubscribe: (() => void) | undefined

    async function initializeAuth() {
      await container.authRepository.waitForAuthReady()

      if (!mounted) return

      unsubscribe = container.authRepository.subscribeToAuthChanges((session) => {
        if (!mounted) return

        if (session) {
          container.sessionStorage.saveSession(session)
          setSession(
            mapUserToDto(session.user),
            session.accessToken,
            session.expiresAt,
          )
        } else {
          container.sessionStorage.clearSession()
          clearSession()
        }

        setLoading(false)
      })
    }

    initializeAuth()

    return () => {
      mounted = false
      unsubscribe?.()
    }
  }, [setSession, clearSession, setLoading])

  useEffect(() => {
    const expiresAt = useAuthStore.getState().expiresAt
    if (!expiresAt) return

    const timeout = expiresAt - Date.now()
    if (timeout <= 0) {
      container.logoutUseCase.execute().finally(() => clearSession())
      return
    }

    const timer = setTimeout(() => {
      container.logoutUseCase.execute().finally(() => clearSession())
    }, timeout)

    return () => clearTimeout(timer)
  }, [clearSession])

  return <>{children}</>
}
