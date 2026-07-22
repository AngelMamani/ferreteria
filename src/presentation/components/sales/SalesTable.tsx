import { Eye } from 'lucide-react'
import type { SaleDto } from '@application/dto/PosDto.ts'
import { getPaymentMethodLabel } from '@domain/enums/PaymentMethod.ts'
import { formatCurrency, formatDateTime } from '@shared/utils/format.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface SalesTableProps {
  sales: SaleDto[]
  isLoading: boolean
  onViewSale: (sale: SaleDto) => void
}

export function SalesTable({ sales, isLoading, onViewSale }: SalesTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando ventas..." />
      </div>
    )
  }

  if (sales.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay ventas registradas</p>
        <p className="mt-1 text-sm text-slate-400">
          Las ventas del Punto de Venta aparecerán aquí
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Número</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Cliente</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Productos</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Pago</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Total</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Fecha</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-600">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => {
              const cantidadProductos = sale.items.reduce((sum, item) => sum + item.cantidad, 0)

              return (
                <tr
                  key={sale.id}
                  className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
                >
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-primary-700">
                    {sale.numero}
                  </td>
                  <td className="px-4 py-3">
                    {sale.clienteNombre ? (
                      <div>
                        <p className="font-medium text-slate-800">{sale.clienteNombre}</p>
                        <p className="text-xs text-slate-400">DNI {sale.clienteDni}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {sale.items.length} ítem(s) · {cantidadProductos} unidades
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {getPaymentMethodLabel(sale.metodoPago)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {formatCurrency(sale.total)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(sale.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onViewSale(sale)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50"
                    >
                      <Eye size={14} />
                      Ver
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
