import { AlertCircle, BarChart3, RefreshCw } from 'lucide-react'
import { ReportPeriodFilter } from '@presentation/components/reports/ReportPeriodFilter.tsx'
import { ReportSummaryCards } from '@presentation/components/reports/ReportSummaryCards.tsx'
import { ReportBreakdownSection } from '@presentation/components/reports/ReportBreakdownSection.tsx'
import { ReportTopProducts } from '@presentation/components/reports/ReportTopProducts.tsx'
import { ReportRecentActivity } from '@presentation/components/reports/ReportRecentActivity.tsx'
import { useReports } from '@presentation/hooks/useReports.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'
import { REPORT_PERIOD_LABELS, getReportPeriodDescription } from '@shared/utils/reportPeriod.ts'

export function ReportesPage() {
  const { report, period, isLoading, error, setError, changePeriod, reloadReport } = useReports()

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
            <BarChart3 size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Reportes</h2>
            <p className="text-sm text-slate-500">
              Análisis de ventas, compras, inventario y clientes caseros
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <ReportPeriodFilter period={period} onChange={changePeriod} />
          <button
            type="button"
            onClick={reloadReport}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} />
            Actualizar
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-500">
        Periodo:{' '}
        <span className="font-medium text-slate-700">
          {REPORT_PERIOD_LABELS[period]} · {getReportPeriodDescription(period)}
        </span>
      </p>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {isLoading && !report ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <LoadingSpinner label="Generando reportes..." />
        </div>
      ) : report ? (
        <>
          <ReportSummaryCards report={report} />
          <ReportBreakdownSection report={report} />
          <ReportTopProducts products={report.topProductos} isLoading={isLoading} />
          <ReportRecentActivity
            sales={report.ventasRecientes}
            purchases={report.comprasRecientes}
            isLoading={isLoading}
          />
        </>
      ) : null}
    </div>
  )
}
