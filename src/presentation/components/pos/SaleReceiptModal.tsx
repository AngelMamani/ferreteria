import { CheckCircle2, Printer, Star, X } from 'lucide-react'
import { Button } from '@presentation/components/ui/Button.tsx'
import { formatCurrency, formatDateTime } from '@shared/utils/format.ts'
import { getPaymentMethodLabel } from '@domain/enums/PaymentMethod.ts'
import { useSettingsStore } from '@presentation/store/settingsStore.ts'
import type { SaleDto } from '@application/dto/PosDto.ts'

interface SaleReceiptModalProps {
  sale: SaleDto | null
  isOpen: boolean
  onClose: () => void
}

export function SaleReceiptModal({ sale, isOpen, onClose }: SaleReceiptModalProps) {
  const settings = useSettingsStore((state) => state.settings)

  if (!isOpen || !sale) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="sale-receipt-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
      <div className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="sale-receipt-actions flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 size={22} />
            <h3 className="font-semibold">Venta completada</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col" id="sale-receipt">
          <div className="shrink-0 px-4 pt-4 text-center sm:px-6 sm:pt-5">
            <p className="text-lg font-bold text-slate-800">{settings.nombreComercial}</p>
            {settings.ruc && (
              <p className="text-xs text-slate-500">RUC {settings.ruc}</p>
            )}
            {settings.direccion && (
              <p className="text-xs text-slate-500">{settings.direccion}</p>
            )}
            {settings.telefono && (
              <p className="text-xs text-slate-500">Tel. {settings.telefono}</p>
            )}
            <p className="mt-2 text-sm text-slate-500">Comprobante de venta</p>
            <p className="mt-1 text-xs text-slate-400">{sale.numero}</p>
            <p className="text-xs text-slate-400">{formatDateTime(sale.createdAt)}</p>
          </div>

          {sale.clienteNombre && (
            <div className="mx-4 mt-4 shrink-0 rounded-lg border border-purple-100 bg-purple-50 px-3 py-2 sm:mx-6">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-purple-700">
                <Star size={12} className="fill-purple-500 text-purple-500" />
                Cliente casero
              </p>
              <p className="mt-1 break-words text-sm font-medium text-slate-800">
                {sale.clienteNombre}
              </p>
              {sale.clienteDni && (
                <p className="text-xs text-slate-500">DNI {sale.clienteDni}</p>
              )}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
            <div className="overflow-hidden rounded-lg border border-dashed border-slate-200">
              <table className="w-full table-fixed text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs text-slate-500">
                    <th className="px-2 py-2 text-left font-semibold sm:px-3">Producto</th>
                    <th className="w-10 px-1 py-2 text-center font-semibold">Cant.</th>
                    <th className="hidden w-16 px-1 py-2 text-right font-semibold sm:table-cell">
                      P.U.
                    </th>
                    <th className="w-[4.5rem] px-2 py-2 text-right font-semibold sm:w-20 sm:px-3">
                      Importe
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sale.items.map((item) => (
                    <tr key={item.productoId} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-2 py-2 align-top sm:px-3">
                        <p className="break-words leading-snug text-slate-700">{item.nombre}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400 sm:hidden">
                          {formatCurrency(item.precioUnitario)} c/u
                        </p>
                      </td>
                      <td className="px-1 py-2 text-center align-top tabular-nums text-slate-700">
                        {item.cantidad}
                      </td>
                      <td className="hidden px-1 py-2 text-right align-top tabular-nums text-slate-600 sm:table-cell">
                        {formatCurrency(item.precioUnitario)}
                      </td>
                      <td className="px-2 py-2 text-right align-top font-medium tabular-nums text-slate-800 sm:px-3">
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="shrink-0 space-y-1.5 border-t border-dashed border-slate-200 px-4 py-4 text-sm sm:px-6">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Subtotal</span>
              <span className="tabular-nums">{formatCurrency(sale.subtotal)}</span>
            </div>
            {sale.descuento > 0 && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Descuento</span>
                <span className="tabular-nums">-{formatCurrency(sale.descuento)}</span>
              </div>
            )}
            <div className="flex justify-between gap-3 border-t border-slate-100 pt-2 text-base font-bold">
              <span>Total</span>
              <span className="text-primary-600 tabular-nums">{formatCurrency(sale.total)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1">
              <span className="shrink-0 text-slate-500">Pago</span>
              <span className="text-right">{getPaymentMethodLabel(sale.metodoPago)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="shrink-0 text-slate-500">Vendedor</span>
              <span className="break-words text-right">{sale.vendedorNombre}</span>
            </div>
            {settings.mensajeBoleta && (
              <p className="pt-2 text-center text-xs text-slate-500">{settings.mensajeBoleta}</p>
            )}
          </div>
        </div>

        <div className="sale-receipt-actions flex shrink-0 gap-3 border-t border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
          <Button variant="secondary" className="flex-1" onClick={handlePrint}>
            <Printer size={16} />
            Imprimir
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Nueva venta
          </Button>
        </div>
      </div>
    </div>
  )
}
