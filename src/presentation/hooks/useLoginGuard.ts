import { useEffect, useState } from 'react'
import type { LoginAttemptStatus } from '@application/ports/SecurityPorts.ts'
import { container } from '@infrastructure/di/container.ts'

export function useLoginGuard(email: string, refreshToken = 0) {
  const [status, setStatus] = useState<LoginAttemptStatus>(() =>
    container.rateLimiter.getLoginStatus(email),
  )

  useEffect(() => {
    setStatus(container.rateLimiter.getLoginStatus(email))
  }, [email, refreshToken])

  useEffect(() => {
    if (status.remainingLockMs <= 0 && status.minDelayMs <= 0) return

    const intervalId = window.setInterval(() => {
      setStatus(container.rateLimiter.getLoginStatus(email))
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [email, status.remainingLockMs, status.minDelayMs])

  const isBlocked = !status.canAttempt

  return {
    status,
    isBlocked,
  }
}
