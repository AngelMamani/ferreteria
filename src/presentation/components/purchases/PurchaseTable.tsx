import type { PurchaseDto } from '@application/dto/PurchaseDto.ts'
import { formatCurrency, formatDateTime } from '@shared/utils/format.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface PurchaseTableProps {
  purchases: PurchaseDto[]
  isLoading: boolean
}

export function PurchaseTable({ purchases, isLoading }: PurchaseTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando compras..." />
      </div>
    )
  }

  if (purchases.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay compras registradas</p>
        <p className="mt-1 text-sm text-slate-400">Registra la primera compra a un proveedor</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Número</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Proveedor</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Productos</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Total</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr
                key={purchase.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold text-primary-700">
                  {purchase.numero}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{purchase.proveedorNombre}</p>
                  {purchase.observaciones && (
                    <p className="text-xs text-slate-400">{purchase.observaciones}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {purchase.items.length} ítem(s) · {purchase.cantidadProductos} unidades
                </td>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  {formatCurrency(purchase.total)}
                </td>
                <td className="px-4 py-3 text-slate-600">{formatDateTime(purchase.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
