import { useEffect, useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import type { LoginAttemptStatus } from '@application/ports/SecurityPorts.ts'
import { container } from '@infrastructure/di/container.ts'
import { formatDurationMs } from '@shared/utils/security.ts'

interface LoginSecurityBannerProps {
  email: string
  refreshToken?: number
}

export function LoginSecurityBanner({ email, refreshToken = 0 }: LoginSecurityBannerProps) {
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

  if (status.minDelayMs > 0) {
    return null
  }

  if (status.isGlobalLock || status.isAccountLock) {
    return (
      <div
        className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
        role="alert"
      >
        <ShieldAlert size={14} className="shrink-0" />
        <span>Acceso suspendido · reintento en {formatDurationMs(status.remainingLockMs)}</span>
      </div>
    )
  }

  if (status.remainingAttempts < status.maxAttempts) {
    return null
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
      <p className="flex items-center gap-1.5 font-medium text-slate-700">
        <ShieldAlert size={12} className="shrink-0 text-[#0f2744]" />
        Protección activa · máx. {status.maxAttempts} intentos · bloqueo progresivo
      </p>
    </div>
  )
}
