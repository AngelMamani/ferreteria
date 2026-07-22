import { Package, AlertTriangle, Ban, Boxes } from 'lucide-react'
import type { InventoryStatsDto } from '@application/dto/PosDto.ts'

interface InventoryStatsProps {
  stats: InventoryStatsDto
}

export function InventoryStats({ stats }: InventoryStatsProps) {
  const cards = [
    { label: 'Total productos', value: stats.total, icon: Boxes, color: 'text-blue-600 bg-blue-50' },
    { label: 'Activos', value: stats.activos, icon: Package, color: 'text-green-600 bg-green-50' },
    { label: 'Stock bajo', value: stats.stockBajo, icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
    { label: 'Sin stock', value: stats.sinStock, icon: Ban, color: 'text-red-600 bg-red-50' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
