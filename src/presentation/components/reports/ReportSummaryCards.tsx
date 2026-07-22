import {
  ShoppingBag,
  ShoppingCart,
  Star,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react'
import type { ReportsDashboardDto } from '@application/dto/ReportDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'

interface ReportSummaryCardsProps {
  report: ReportsDashboardDto
}

export function ReportSummaryCards({ report }: ReportSummaryCardsProps) {
  const margenEstimado = report.ventas.montoTotal - report.compras.montoTotal

  const cards = [
    {
      label: 'Ventas',
      value: formatCurrency(report.ventas.montoTotal),
      hint: `${report.ventas.cantidad} operación(es)`,
      icon: ShoppingCart,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'Compras',
      value: formatCurrency(report.compras.montoTotal),
      hint: `${report.compras.cantidad} compra(s)`,
      icon: Truck,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Balance estimado',
      value: formatCurrency(margenEstimado),
      hint: 'Ventas − compras del periodo',
      icon: margenEstimado >= 0 ? TrendingUp : TrendingDown,
      color: margenEstimado >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50',
    },
    {
      label: 'Ventas a caseros',
      value: String(report.ventas.ventasCaseros),
      hint: 'Con cliente registrado',
      icon: Star,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      label: 'Valor inventario',
      value: formatCurrency(report.inventario.valorVenta),
      hint: `Costo ${formatCurrency(report.inventario.valorCosto)}`,
      icon: ShoppingBag,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Clientes activos',
      value: String(report.clientesActivos),
      hint: 'Caseros registrados',
      icon: Users,
      color: 'text-indigo-600 bg-indigo-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className={`rounded-lg p-2.5 ${card.color}`}>
            <card.icon size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className="text-xl font-bold text-slate-800">{card.value}</p>
            <p className="text-xs text-slate-400">{card.hint}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
