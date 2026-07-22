export function formatDurationMs(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000)

  if (totalSeconds < 60) {
    return `${totalSeconds} segundo(s)`
  }

  const totalMinutes = Math.ceil(totalSeconds / 60)

  if (totalMinutes < 60) {
    return `${totalMinutes} minuto(s)`
  }

  const totalHours = Math.ceil(totalMinutes / 60)
  return `${totalHours} hora(s)`
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}
