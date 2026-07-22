import { CreditCard, ShoppingCart, Star, Wallet } from 'lucide-react'
import type { SaleSummaryDto } from '@application/dto/SaleListDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'

interface SaleStatsProps {
  summary: SaleSummaryDto
}

export function SaleStats({ summary }: SaleStatsProps) {
  const cards = [
    {
      label: 'Ventas registradas',
      value: summary.totalVentas,
      icon: ShoppingCart,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'Monto total',
      value: formatCurrency(summary.montoTotal),
      icon: Wallet,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Productos vendidos',
      value: summary.productosVendidos,
      icon: CreditCard,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      label: 'Ventas a caseros',
      value: summary.ventasCaseros,
      icon: Star,
      color: 'text-amber-600 bg-amber-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
          </div>
        </div>
      ))}
    </div>
  )
}
