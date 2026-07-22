import type { IRateLimiter, LoginAttemptStatus } from '@application/ports/SecurityPorts.ts'
import { SECURITY_CONFIG } from '@shared/constants/security.constants.ts'

interface AttemptRecord {
  count: number
  lockedUntil: number | null
  lastAttempt: number
  lockoutStrikes: number
}

const GLOBAL_KEY = 'login:__device__'

function emptyStatus(maxAttempts: number): LoginAttemptStatus {
  return {
    canAttempt: true,
    remainingAttempts: maxAttempts,
    maxAttempts,
    remainingLockMs: 0,
    lockoutLevel: 0,
    isGlobalLock: false,
    isAccountLock: false,
    minDelayMs: 0,
  }
}

export class RateLimiter implements IRateLimiter {
  private getRecords(): Record<string, AttemptRecord> {
    try {
      const raw = localStorage.getItem(SECURITY_CONFIG.RATE_LIMIT_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as Record<string, AttemptRecord>) : {}
    } catch {
      return {}
    }
  }

  private saveRecords(records: Record<string, AttemptRecord>): void {
    localStorage.setItem(SECURITY_CONFIG.RATE_LIMIT_STORAGE_KEY, JSON.stringify(records))
  }

  private getEmailKey(email: string): string {
    return `login:${email.trim().toLowerCase()}`
  }

  private resolveRecord(records: Record<string, AttemptRecord>, key: string): AttemptRecord {
    const current = records[key]

    if (!current) {
      return { count: 0, lockedUntil: null, lastAttempt: 0, lockoutStrikes: 0 }
    }

    if (current.lockedUntil && Date.now() >= current.lockedUntil) {
      return {
        ...current,
        count: 0,
        lockedUntil: null,
      }
    }

    return current
  }

  private getLockoutDuration(strikes: number, baseMs: number, maxMs: number): number {
    const multiplier = 2 ** Math.max(0, strikes - 1)
    return Math.min(baseMs * multiplier, maxMs)
  }

  private getRecordStatus(key: string, maxAttempts: number): LoginAttemptStatus {
    const records = this.getRecords()
    const record = this.resolveRecord(records, key)
    const now = Date.now()
    const minDelayMs =
      record.lastAttempt > 0
        ? Math.max(0, SECURITY_CONFIG.MIN_ATTEMPT_INTERVAL_MS - (now - record.lastAttempt))
        : 0

    if (record.lockedUntil && now < record.lockedUntil) {
      return {
        canAttempt: false,
        remainingAttempts: 0,
        maxAttempts,
        remainingLockMs: record.lockedUntil - now,
        lockoutLevel: record.lockoutStrikes,
        isGlobalLock: key === GLOBAL_KEY,
        isAccountLock: key !== GLOBAL_KEY,
        minDelayMs,
      }
    }

    const remainingAttempts = Math.max(0, maxAttempts - record.count)

    return {
      canAttempt: remainingAttempts > 0 && minDelayMs === 0,
      remainingAttempts,
      maxAttempts,
      remainingLockMs: 0,
      lockoutLevel: record.lockoutStrikes,
      isGlobalLock: false,
      isAccountLock: false,
      minDelayMs,
    }
  }

  getLoginStatus(email: string): LoginAttemptStatus {
    const normalizedEmail = email.trim().toLowerCase()
    const globalStatus = this.getRecordStatus(
      GLOBAL_KEY,
      SECURITY_CONFIG.MAX_GLOBAL_ATTEMPTS,
    )

    const accountStatus = normalizedEmail
      ? this.getRecordStatus(
          this.getEmailKey(normalizedEmail),
          SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS,
        )
      : emptyStatus(SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS)

    const remainingLockMs = Math.max(
      globalStatus.remainingLockMs,
      accountStatus.remainingLockMs,
    )
    const minDelayMs = Math.max(globalStatus.minDelayMs, accountStatus.minDelayMs)
    const canAttempt =
      globalStatus.remainingLockMs === 0 &&
      accountStatus.remainingLockMs === 0 &&
      globalStatus.remainingAttempts > 0 &&
      (normalizedEmail ? accountStatus.remainingAttempts > 0 : true) &&
      minDelayMs === 0

    return {
      canAttempt,
      remainingAttempts: normalizedEmail
        ? accountStatus.remainingAttempts
        : globalStatus.remainingAttempts,
      maxAttempts: SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS,
      remainingLockMs,
      lockoutLevel: Math.max(globalStatus.lockoutLevel, accountStatus.lockoutLevel),
      isGlobalLock: globalStatus.remainingLockMs > 0,
      isAccountLock:
        accountStatus.remainingLockMs > 0 && globalStatus.remainingLockMs === 0,
      minDelayMs,
    }
  }

  canAttemptLogin(email: string): boolean {
    return this.getLoginStatus(email).canAttempt
  }

  private registerFailure(
    records: Record<string, AttemptRecord>,
    key: string,
    maxAttempts: number,
    baseLockMs: number,
    maxLockMs: number,
  ): void {
    const record = this.resolveRecord(records, key)
    const newCount = record.count + 1
    const shouldLock = newCount >= maxAttempts
    const lockoutStrikes = shouldLock ? record.lockoutStrikes + 1 : record.lockoutStrikes

    records[key] = {
      count: shouldLock ? 0 : newCount,
      lastAttempt: Date.now(),
      lockoutStrikes,
      lockedUntil: shouldLock
        ? Date.now() + this.getLockoutDuration(lockoutStrikes, baseLockMs, maxLockMs)
        : null,
    }
  }

  recordFailedAttempt(email: string): LoginAttemptStatus {
    const records = this.getRecords()
    const normalizedEmail = email.trim().toLowerCase()

    this.registerFailure(
      records,
      GLOBAL_KEY,
      SECURITY_CONFIG.MAX_GLOBAL_ATTEMPTS,
      SECURITY_CONFIG.GLOBAL_LOCKOUT_MS,
      SECURITY_CONFIG.GLOBAL_LOCKOUT_MS,
    )

    if (normalizedEmail) {
      this.registerFailure(
        records,
        this.getEmailKey(normalizedEmail),
        SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS,
        SECURITY_CONFIG.LOCKOUT_BASE_MS,
        SECURITY_CONFIG.LOCKOUT_MAX_MS,
      )
    }

    this.saveRecords(records)
    return this.getLoginStatus(normalizedEmail)
  }

  resetLoginAttempts(email: string): void {
    const records = this.getRecords()
    delete records[this.getEmailKey(email)]
    delete records[GLOBAL_KEY]
    this.saveRecords(records)
  }

  getRemainingLockTimeMs(email: string): number {
    return this.getLoginStatus(email).remainingLockMs
  }
}
