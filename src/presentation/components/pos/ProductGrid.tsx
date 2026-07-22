import { Package, Plus } from 'lucide-react'
import type { ProductDto } from '@application/dto/PosDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface ProductGridProps {
  products: ProductDto[]
  isLoading: boolean
  onAddProduct: (product: ProductDto) => void
}

export function ProductGrid({ products, isLoading, onAddProduct }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner label="Cargando productos..." />
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-center">
        <Package size={40} className="mb-3 text-slate-300" />
        <p className="font-medium text-slate-600">No se encontraron productos</p>
        <p className="mt-1 text-sm text-slate-400">
          Ejecuta <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">npm run seed:products</code>
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <button
          key={product.id}
          type="button"
          disabled={!product.tieneStock}
          onClick={() => onAddProduct(product)}
          className="group flex flex-col rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-primary-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
              <Package size={18} />
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
              {product.codigo}
            </span>
          </div>

          <p className="line-clamp-2 flex-1 text-sm font-medium text-slate-800 group-hover:text-primary-700">
            {product.nombre}
          </p>

          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-base font-bold text-primary-600">
                {formatCurrency(product.precioVenta)}
              </p>
              <p className={`text-xs ${product.stockBajo ? 'text-amber-600' : 'text-slate-400'}`}>
                Stock: {product.stock} {product.unidadMedida}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white opacity-0 transition-opacity group-hover:opacity-100 group-disabled:opacity-0">
              <Plus size={16} />
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}
