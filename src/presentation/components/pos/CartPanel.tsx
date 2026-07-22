import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { Button } from '@presentation/components/ui/Button.tsx'
import { ClientCartSelector } from '@presentation/components/pos/ClientCartSelector.tsx'
import { formatCurrency } from '@shared/utils/format.ts'
import { PAYMENT_METHODS } from '@shared/constants/pos.constants.ts'
import type { CartItemDto, SelectedClientDto } from '@application/dto/PosDto.ts'
import type { ClientDto } from '@application/dto/ClientDto.ts'

interface CartPanelProps {
  items: CartItemDto[]
  clients: ClientDto[]
  selectedClient: SelectedClientDto | null
  subtotal: number
  descuento: number
  total: number
  cantidadItems: number
  metodoPago: string
  hideHeader?: boolean
  onUpdateQuantity: (productoId: string, cantidad: number) => void
  onRemoveItem: (productoId: string) => void
  onSelectClient: (client: SelectedClientDto | null) => void
  onSetDescuento: (descuento: number) => void
  onSetMetodoPago: (metodo: string) => void
  onClearCart: () => void
  onCheckout: () => void
  checkoutDisabled?: boolean
}

export function CartPanel({
  items,
  clients,
  selectedClient,
  subtotal,
  descuento,
  total,
  cantidadItems,
  metodoPago,
  hideHeader = false,
  onUpdateQuantity,
  onRemoveItem,
  onSelectClient,
  onSetDescuento,
  onSetMetodoPago,
  onClearCart,
  onCheckout,
  checkoutDisabled = false,
}: CartPanelProps) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm lg:rounded-xl lg:border lg:shadow-sm max-lg:rounded-none max-lg:border-0 max-lg:shadow-none">
      {!hideHeader && (
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingCart size={20} className="text-primary-600" />
            <h3 className="font-semibold text-slate-800">Carrito</h3>
            {cantidadItems > 0 && (
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-bold text-primary-700">
                {cantidadItems}
              </span>
            )}
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs text-red-500 hover:text-red-700"
            >
              Vaciar
            </button>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-12 text-center">
            <ShoppingCart size={36} className="mb-3 text-slate-200" />
            <p className="text-sm text-slate-400">Agrega productos al carrito</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.productoId}
                className="rounded-lg border border-slate-100 bg-slate-50/50 p-3"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{item.nombre}</p>
                    <p className="text-xs text-slate-400">{item.codigo}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productoId)}
                    className="shrink-0 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productoId, item.cantidad - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productoId, item.cantidad + 1)}
                      disabled={item.cantidad >= item.stockDisponible}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {items.length > 0 && (
        <div className="border-t border-slate-100 p-4">
          <ClientCartSelector
            clients={clients}
            selectedClient={selectedClient}
            onSelectClient={onSelectClient}
          />

          <div className="mb-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Descuento</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={descuento || ''}
                onChange={(e) => onSetDescuento(Number.parseFloat(e.target.value) || 0)}
                className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right text-sm focus:border-primary-500 focus:outline-none"
                placeholder="0.00"
              />
            </div>

            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span className="text-primary-600">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="mb-3">
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              Método de pago
            </label>
            <select
              value={metodoPago}
              onChange={(e) => onSetMetodoPago(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            size="lg"
            className="w-full rounded-xl"
            onClick={onCheckout}
            disabled={checkoutDisabled}
          >
            Cobrar {formatCurrency(total)}
          </Button>
        </div>
      )}
    </div>
  )
}
