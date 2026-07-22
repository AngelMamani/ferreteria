export type ReportPeriod = 'actual' | 'semanal' | 'mensual'

export const REPORT_PERIOD_LABELS: Record<ReportPeriod, string> = {
  actual: 'Actual',
  semanal: 'Semanal',
  mensual: 'Mensual',
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function getReportPeriodRange(
  period: ReportPeriod,
  referenceDate = new Date(),
): { start: Date; end: Date } {
  const today = startOfDay(referenceDate)

  if (period === 'actual') {
    const end = new Date(today)
    end.setHours(23, 59, 59, 999)
    return { start: today, end }
  }

  if (period === 'semanal') {
    const day = today.getDay()
    const daysSinceMonday = day === 0 ? 6 : day - 1
    const start = new Date(today)
    start.setDate(start.getDate() - daysSinceMonday)

    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    end.setHours(23, 59, 59, 999)

    return { start, end }
  }

  const start = new Date(today.getFullYear(), today.getMonth(), 1)
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999)

  return { start, end }
}

export function isDateInReportPeriod(date: Date, period: ReportPeriod): boolean {
  const { start, end } = getReportPeriodRange(period)
  return date >= start && date <= end
}

export function getReportPeriodDescription(period: ReportPeriod): string {
  const { start, end } = getReportPeriodRange(period)
  const dateFormatter = new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  if (period === 'actual') {
    return `Hoy · ${dateFormatter.format(start)}`
  }

  if (period === 'semanal') {
    return `Lunes a domingo · ${dateFormatter.format(start)} - ${dateFormatter.format(end)}`
  }

  const monthFormatter = new Intl.DateTimeFormat('es-PE', {
    month: 'long',
    year: 'numeric',
  })

  return `Mes completo · ${monthFormatter.format(start)}`
}
