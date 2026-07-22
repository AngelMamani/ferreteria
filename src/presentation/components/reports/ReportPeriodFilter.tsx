import type { ReportPeriod } from '@shared/utils/reportPeriod.ts'
import { REPORT_PERIOD_LABELS } from '@shared/utils/reportPeriod.ts'

interface ReportPeriodFilterProps {
  period: ReportPeriod
  onChange: (period: ReportPeriod) => void
}

const PERIODS: ReportPeriod[] = ['actual', 'semanal', 'mensual']

export function ReportPeriodFilter({ period, onChange }: ReportPeriodFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {PERIODS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            period === option
              ? 'bg-primary-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          {REPORT_PERIOD_LABELS[option]}
        </button>
      ))}
    </div>
  )
}
