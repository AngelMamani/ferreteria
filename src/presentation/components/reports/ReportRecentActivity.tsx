import type {
  ReportRecentPurchaseDto,
  ReportRecentSaleDto,
} from '@application/dto/ReportDto.ts'
import { getPaymentMethodLabel } from '@domain/enums/PaymentMethod.ts'
import { formatCurrency, formatDateTime } from '@shared/utils/format.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface ReportRecentActivityProps {
  sales: ReportRecentSaleDto[]
  purchases: ReportRecentPurchaseDto[]
  isLoading: boolean
}

export function ReportRecentActivity({
  sales,
  purchases,
  isLoading,
}: ReportRecentActivityProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando actividad..." />
      </div>
    )
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">Ventas recientes</h3>
        </div>
        {sales.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">
            Sin ventas en el periodo
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-4 py-3 font-semibold text-slate-600">Número</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Total</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-primary-700">
                        {sale.numero}
                      </p>
                      <p className="text-xs text-slate-400">
                        {getPaymentMethodLabel(sale.metodoPago)}
                        {sale.clienteNombre ? ` · ${sale.clienteNombre}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {formatCurrency(sale.total)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateTime(sale.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">Compras recientes</h3>
        </div>
        {purchases.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">
            Sin compras en el periodo
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-4 py-3 font-semibold text-slate-600">Número</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Proveedor</th>
                  <th className="px-4 py-3 font-semibold text-slate-600">Total</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((purchase) => (
                  <tr key={purchase.id} className="border-b border-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-blue-700">
                        {purchase.numero}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDateTime(purchase.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{purchase.proveedorNombre}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {formatCurrency(purchase.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
