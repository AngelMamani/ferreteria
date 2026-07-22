import { useCallback, useEffect, useState } from 'react'
import type { ReportsDashboardDto } from '@application/dto/ReportDto.ts'
import { container } from '@infrastructure/di/container.ts'
import type { ReportPeriod } from '@shared/utils/reportPeriod.ts'

export function useReports(initialPeriod: ReportPeriod = 'actual') {
  const [period, setPeriod] = useState<ReportPeriod>(initialPeriod)
  const [report, setReport] = useState<ReportsDashboardDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadReport = useCallback(async (selectedPeriod: ReportPeriod) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.getReportsDashboardUseCase.execute(selectedPeriod)
      setReport(result)
    } catch {
      setError('No se pudieron cargar los reportes')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReport(period)
  }, [period, loadReport])

  const changePeriod = useCallback((selectedPeriod: ReportPeriod) => {
    setPeriod(selectedPeriod)
  }, [])

  return {
    report,
    period,
    isLoading,
    error,
    setError,
    changePeriod,
    reloadReport: () => loadReport(period),
  }
}
