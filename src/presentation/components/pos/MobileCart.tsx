import { ChevronUp, ShoppingCart, X } from 'lucide-react'
import { CartPanel } from '@presentation/components/pos/CartPanel.tsx'
import { formatCurrency } from '@shared/utils/format.ts'
import type { CartItemDto, SelectedClientDto } from '@application/dto/PosDto.ts'
import type { ClientDto } from '@application/dto/ClientDto.ts'

interface MobileCartProps {
  isOpen: boolean
  items: CartItemDto[]
  clients: ClientDto[]
  selectedClient: SelectedClientDto | null
  subtotal: number
  descuento: number
  total: number
  cantidadItems: number
  metodoPago: string
  onOpen: () => void
  onClose: () => void
  onUpdateQuantity: (productoId: string, cantidad: number) => void
  onRemoveItem: (productoId: string) => void
  onSelectClient: (client: SelectedClientDto | null) => void
  onSetDescuento: (descuento: number) => void
  onSetMetodoPago: (metodo: string) => void
  onClearCart: () => void
  onCheckout: () => void
  checkoutDisabled?: boolean
}

export function MobileCart({
  isOpen,
  items,
  clients,
  selectedClient,
  subtotal,
  descuento,
  total,
  cantidadItems,
  metodoPago,
  onOpen,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSelectClient,
  onSetDescuento,
  onSetMetodoPago,
  onClearCart,
  onCheckout,
  checkoutDisabled = false,
}: MobileCartProps) {
  if (items.length === 0) return null

  return (
    <>
      {!isOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] lg:hidden">
          <button
            type="button"
            onClick={onOpen}
            className="flex w-full items-center gap-3 rounded-xl bg-primary-600 px-4 py-3.5 text-white shadow-md active:scale-[0.99]"
          >
            <div className="relative">
              <ShoppingCart size={22} />
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-primary-600">
                {cantidadItems}
              </span>
            </div>
            <div className="flex flex-1 flex-col items-start text-left">
              <span className="text-xs font-medium text-primary-100">Carrito activo</span>
              <span className="text-sm font-bold">{cantidadItems} producto(s)</span>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold">{formatCurrency(total)}</p>
              <p className="flex items-center gap-0.5 text-xs text-primary-100">
                Ver carrito <ChevronUp size={14} />
              </p>
            </div>
          </button>
        </div>
      )}

      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={onClose}
            aria-label="Cerrar carrito"
          />

          <div className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88svh] flex-col rounded-t-2xl bg-white shadow-2xl lg:hidden">
            <div className="flex shrink-0 flex-col items-center border-b border-slate-100 px-4 pt-3 pb-2">
              <div className="mb-3 h-1 w-10 rounded-full bg-slate-200" aria-hidden="true" />
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={20} className="text-primary-600" />
                  <h3 className="font-semibold text-slate-800">Carrito</h3>
                  <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-bold text-primary-700">
                    {cantidadItems}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Vaciar
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    aria-label="Cerrar"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <CartPanel
                hideHeader
                items={items}
                clients={clients}
                selectedClient={selectedClient}
                subtotal={subtotal}
                descuento={descuento}
                total={total}
                cantidadItems={cantidadItems}
                metodoPago={metodoPago}
                onUpdateQuantity={onUpdateQuantity}
                onRemoveItem={onRemoveItem}
                onSelectClient={onSelectClient}
                onSetDescuento={onSetDescuento}
                onSetMetodoPago={onSetMetodoPago}
                onClearCart={onClearCart}
                onCheckout={onCheckout}
                checkoutDisabled={checkoutDisabled}
              />
            </div>
          </div>
        </>
      )}
    </>
  )
}
