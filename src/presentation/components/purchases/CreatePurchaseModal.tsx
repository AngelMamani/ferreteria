import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, Trash2, X } from 'lucide-react'
import type { ProductDto } from '@application/dto/PosDto.ts'
import type { PurchaseCartItemDto } from '@application/dto/PurchaseDto.ts'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'
import { formatCurrency } from '@shared/utils/format.ts'
import { buildPurchaseNumberPrefix } from '@shared/utils/purchaseNumber.ts'
import { roundMoney } from '@domain/entities/Purchase.ts'

interface CreatePurchaseModalProps {
  isOpen: boolean
  isSaving: boolean
  suppliers: SupplierDto[]
  onClose: () => void
  onSearchProducts: (query: string) => Promise<ProductDto[]>
  onConfirm: (data: {
    proveedorId: string
    items: PurchaseCartItemDto[]
    observaciones?: string
  }) => Promise<boolean>
}

export function CreatePurchaseModal({
  isOpen,
  isSaving,
  suppliers,
  onClose,
  onSearchProducts,
  onConfirm,
}: CreatePurchaseModalProps) {
  const [proveedorId, setProveedorId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<ProductDto[]>([])
  const [cartItems, setCartItems] = useState<PurchaseCartItemDto[]>([])
  const [observaciones, setObservaciones] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setProveedorId(suppliers[0]?.id ?? '')
      setSearchQuery('')
      setSearchResults([])
      setCartItems([])
      setObservaciones('')
    }
  }, [isOpen, suppliers])

  useEffect(() => {
    if (!isOpen) return

    const timeout = setTimeout(async () => {
      setIsSearching(true)
      try {
        const results = await onSearchProducts(searchQuery)
        setSearchResults(results.filter((product) => product.activo))
      } finally {
        setIsSearching(false)
      }
    }, 250)

    return () => clearTimeout(timeout)
  }, [isOpen, searchQuery, onSearchProducts])

  const total = useMemo(
    () => roundMoney(cartItems.reduce((sum, item) => sum + item.cantidad * item.precioCosto, 0)),
    [cartItems],
  )

  const selectedSupplier = useMemo(
    () => suppliers.find((supplier) => supplier.id === proveedorId) ?? null,
    [suppliers, proveedorId],
  )

  const purchaseNumberPrefix = selectedSupplier
    ? buildPurchaseNumberPrefix(selectedSupplier.nombre)
    : null

  if (!isOpen) return null

  const addProduct = (product: ProductDto) => {
    setCartItems((current) => {
      const existing = current.find((item) => item.productoId === product.id)
      if (existing) {
        return current.map((item) =>
          item.productoId === product.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item,
        )
      }

      return [
        ...current,
        {
          productoId: product.id,
          codigo: product.codigo,
          nombre: product.nombre,
          cantidad: 1,
          precioCosto: product.precioVenta > 0 ? Math.round(product.precioVenta * 0.7 * 100) / 100 : 0,
        },
      ]
    })
    setSearchQuery('')
  }

  const updateItem = (productoId: string, field: 'cantidad' | 'precioCosto', value: number) => {
    setCartItems((current) =>
      current.map((item) =>
        item.productoId === productoId ? { ...item, [field]: value } : item,
      ),
    )
  }

  const removeItem = (productoId: string) => {
    setCartItems((current) => current.filter((item) => item.productoId !== productoId))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!proveedorId || cartItems.length === 0) return

    const success = await onConfirm({
      proveedorId,
      items: cartItems,
      observaciones: observaciones || undefined,
    })

    if (success) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Registrar compra</h3>
            <p className="text-sm text-slate-500">Ingresa mercadería y actualiza el stock automáticamente</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {suppliers.length === 0 ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              No hay proveedores activos. Ejecuta el seed de proveedores o créalos en Firebase.
            </div>
          ) : (
            <div>
              <label htmlFor="proveedor-select" className="mb-1.5 block text-sm font-medium text-slate-700">
                Proveedor
              </label>
              <select
                id="proveedor-select"
                value={proveedorId}
                onChange={(e) => setProveedorId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.nombre}
                    {supplier.ruc ? ` · RUC ${supplier.ruc}` : ''}
                  </option>
                ))}
              </select>
              {purchaseNumberPrefix && (
                <p className="mt-1 text-xs text-slate-400">
                  Código automático: {purchaseNumberPrefix}-000001, {purchaseNumberPrefix}-000002...
                  (correlativo por proveedor)
                </p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Buscar producto</label>
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Código o nombre del producto..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
            {searchQuery && (
              <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-slate-200">
                {isSearching ? (
                  <p className="px-4 py-3 text-sm text-slate-400">Buscando...</p>
                ) : searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-slate-400">Sin resultados</p>
                ) : (
                  searchResults.slice(0, 8).map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProduct(product)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">{product.nombre}</p>
                        <p className="text-xs text-slate-400">{product.codigo} · Stock {product.stock}</p>
                      </div>
                      <Plus size={16} className="text-primary-600" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200">
            <div className="border-b border-slate-100 px-4 py-3">
              <h4 className="font-semibold text-slate-800">Productos de la compra</h4>
            </div>
            {cartItems.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-400">
                Agrega productos desde el buscador
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {cartItems.map((item) => (
                  <li key={item.productoId} className="grid gap-3 px-4 py-3 sm:grid-cols-[1fr_100px_120px_auto] sm:items-end">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{item.nombre}</p>
                      <p className="text-xs text-slate-400">{item.codigo}</p>
                    </div>
                    <Input
                      label="Cantidad"
                      type="number"
                      min={1}
                      value={item.cantidad}
                      onChange={(e) =>
                        updateItem(item.productoId, 'cantidad', Number.parseInt(e.target.value, 10) || 1)
                      }
                    />
                    <Input
                      label="Costo unit. (S/)"
                      type="number"
                      min={0}
                      step={0.01}
                      value={item.precioCosto}
                      onChange={(e) =>
                        updateItem(
                          item.productoId,
                          'precioCosto',
                          Number.parseFloat(e.target.value) || 0,
                        )
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.productoId)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Input
            label="Observaciones (opcional)"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ej: Factura F001-123, entrega parcial..."
          />

          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <span className="text-sm text-slate-600">Total de la compra</span>
            <span className="text-xl font-bold text-slate-800">{formatCurrency(total)}</span>
          </div>

          <div className="flex gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isSaving}
              disabled={suppliers.length === 0 || cartItems.length === 0}
            >
              Registrar compra
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
