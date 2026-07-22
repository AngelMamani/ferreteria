import type { ReportTopProductDto } from '@application/dto/ReportDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface ReportTopProductsProps {
  products: ReportTopProductDto[]
  isLoading: boolean
}

export function ReportTopProducts({ products, isLoading }: ReportTopProductsProps) {
  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando productos..." />
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="font-semibold text-slate-800">Productos más vendidos</h3>
        <p className="text-sm text-slate-500">Top 5 del periodo seleccionado</p>
      </div>

      {products.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-400">
          No hay ventas en este periodo
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="px-5 py-3 font-semibold text-slate-600">Producto</th>
                <th className="px-5 py-3 font-semibold text-slate-600">Cantidad</th>
                <th className="px-5 py-3 font-semibold text-slate-600">Monto</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, index) => (
                <tr key={product.productoId} className="border-b border-slate-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium text-slate-800">{product.nombre}</p>
                        <p className="text-xs text-slate-400">{product.codigo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-700">{product.cantidadVendida}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800">
                    {formatCurrency(product.montoTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
