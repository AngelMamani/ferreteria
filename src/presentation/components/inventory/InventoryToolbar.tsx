import { Search } from 'lucide-react'
import { STOCK_STATUS } from '@shared/constants/inventory.constants.ts'
import type { StockStatusFilter } from '@shared/constants/inventory.constants.ts'

interface InventoryToolbarProps {
  searchQuery: string
  filter: StockStatusFilter
  onSearchChange: (value: string) => void
  onFilterChange: (filter: StockStatusFilter) => void
  onAddClick: () => void
  canWrite: boolean
}

const FILTERS = [
  { value: STOCK_STATUS.ALL, label: 'Todos' },
  { value: STOCK_STATUS.ACTIVE, label: 'Activos' },
  { value: STOCK_STATUS.LOW, label: 'Stock bajo' },
  { value: STOCK_STATUS.OUT, label: 'Sin stock' },
  { value: STOCK_STATUS.INACTIVE, label: 'Inactivos' },
] as const

export function InventoryToolbar({
  searchQuery,
  filter,
  onSearchChange,
  onFilterChange,
  onAddClick,
  canWrite,
}: InventoryToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 sm:max-w-md">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por código, nombre o categoría..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-slate-200 bg-white p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => onFilterChange(f.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === f.value
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={onAddClick}
            className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
          >
            + Nuevo producto
          </button>
        )}
      </div>
    </div>
  )
}
