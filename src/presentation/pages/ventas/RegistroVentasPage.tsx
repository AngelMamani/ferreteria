import { useState } from 'react'
import { AlertCircle, RefreshCw, Receipt } from 'lucide-react'
import { SaleStats } from '@presentation/components/sales/SaleStats.tsx'
import { SalesTable } from '@presentation/components/sales/SalesTable.tsx'
import { SaleReceiptModal } from '@presentation/components/pos/SaleReceiptModal.tsx'
import { useSales } from '@presentation/hooks/useSales.ts'
import type { SaleDto } from '@application/dto/PosDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'

export function RegistroVentasPage() {
  const { sales, summary, isLoading, error, setError, loadSales } = useSales()
  const [selectedSale, setSelectedSale] = useState<SaleDto | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const handleViewSale = (sale: SaleDto) => {
    setSelectedSale(sale)
    setIsDetailOpen(true)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
            <Receipt size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Registro de Ventas</h2>
            <p className="text-sm text-slate-500">
              Historial completo de ventas realizadas en el Punto de Venta
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadSales}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={14} />
          Actualizar
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <SaleStats summary={summary} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Efectivo</p>
          <p className="mt-1 text-xl font-bold text-green-700">{formatCurrency(summary.efectivo)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Yape</p>
          <p className="mt-1 text-xl font-bold text-purple-700">{formatCurrency(summary.yape)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Descuentos</p>
          <p className="mt-1 text-xl font-bold text-red-600">{formatCurrency(summary.descuentos)}</p>
        </div>
      </div>

      <SalesTable sales={sales} isLoading={isLoading} onViewSale={handleViewSale} />

      <SaleReceiptModal
        sale={selectedSale}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  )
}
