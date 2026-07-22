import { Edit2, Power, PowerOff, Trash2 } from 'lucide-react'
import type { ProductDetailDto } from '@application/dto/PosDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface ProductTableProps {
  products: ProductDetailDto[]
  isLoading: boolean
  canWrite: boolean
  onEdit: (product: ProductDetailDto) => void
  onToggleActive: (product: ProductDetailDto) => void
  onDelete: (product: ProductDetailDto) => void
}

function StockBadge({ product }: { product: ProductDetailDto }) {
  if (!product.activo) {
    return (
      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
        Inactivo
      </span>
    )
  }
  if (product.sinStock) {
    return (
      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
        Sin stock
      </span>
    )
  }
  if (product.stockBajo) {
    return (
      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        Stock bajo
      </span>
    )
  }
  return (
    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
      OK
    </span>
  )
}

export function ProductTable({
  products,
  isLoading,
  canWrite,
  onEdit,
  onToggleActive,
  onDelete,
}: ProductTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando inventario..." />
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay productos</p>
        <p className="mt-1 text-sm text-slate-400">Agrega un producto o cambia el filtro</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Código</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Producto</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Categoría</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Stock</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Estado</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Costo</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Venta</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Margen</th>
              {canWrite && (
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold text-primary-700">
                  {product.codigo}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{product.nombre}</p>
                  <p className="text-xs text-slate-400">{product.unidadMedida}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{product.categoria}</td>
                <td className="px-4 py-3">
                  <span className="font-semibold text-slate-800">{product.stock}</span>
                  <span className="text-xs text-slate-400"> / min {product.stockMinimo}</span>
                </td>
                <td className="px-4 py-3">
                  <StockBadge product={product} />
                </td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(product.precioCosto)}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  {formatCurrency(product.precioVenta)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`font-medium ${product.margen >= 30 ? 'text-green-600' : 'text-amber-600'}`}
                  >
                    {product.margen}%
                  </span>
                </td>
                {canWrite && (
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(product)}
                        className={`rounded-lg p-2 ${
                          product.activo
                            ? 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                            : 'text-slate-400 hover:bg-green-50 hover:text-green-600'
                        }`}
                        aria-label={product.activo ? 'Desactivar' : 'Activar'}
                      >
                        {product.activo ? <PowerOff size={16} /> : <Power size={16} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Eliminar permanentemente"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
