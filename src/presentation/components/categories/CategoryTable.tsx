import { Edit2, Power, PowerOff } from 'lucide-react'
import type { CategoryDto } from '@application/dto/CategoryDto.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface CategoryTableProps {
  categories: CategoryDto[]
  isLoading: boolean
  canWrite: boolean
  onEdit: (category: CategoryDto) => void
  onToggleActive: (category: CategoryDto) => void
}

export function CategoryTable({
  categories,
  isLoading,
  canWrite,
  onEdit,
  onToggleActive,
}: CategoryTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando categorías..." />
      </div>
    )
  }

  if (categories.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay categorías</p>
        <p className="mt-1 text-sm text-slate-400">Crea la primera categoría para tus productos</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Categoría</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Descripción</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Estado</th>
              {canWrite && (
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr
                key={category.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{category.nombre}</p>
                  <p className="text-xs text-slate-400">{category.id}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {category.descripcion || '—'}
                </td>
                <td className="px-4 py-3">
                  {category.activo ? (
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                      Activa
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                      Inactiva
                    </span>
                  )}
                </td>
                {canWrite && (
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(category)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(category)}
                        className={`rounded-lg p-2 ${
                          category.activo
                            ? 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                            : 'text-slate-400 hover:bg-green-50 hover:text-green-600'
                        }`}
                        aria-label={category.activo ? 'Desactivar' : 'Activar'}
                      >
                        {category.activo ? <PowerOff size={16} /> : <Power size={16} />}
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
