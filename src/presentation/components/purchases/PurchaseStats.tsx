import { Package, ShoppingBag, Truck } from 'lucide-react'
import type { PurchaseSummaryDto } from '@application/dto/PurchaseDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'

interface PurchaseStatsProps {
  summary: PurchaseSummaryDto
}

export function PurchaseStats({ summary }: PurchaseStatsProps) {
  const cards = [
    {
      label: 'Compras registradas',
      value: summary.totalCompras,
      icon: Truck,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Monto total',
      value: formatCurrency(summary.montoTotal),
      icon: ShoppingBag,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'Productos ingresados',
      value: summary.productosIngresados,
      icon: Package,
      color: 'text-purple-600 bg-purple-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
