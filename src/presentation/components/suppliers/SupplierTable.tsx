import { Edit2, Mail, Phone, Power, PowerOff } from 'lucide-react'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface SupplierTableProps {
  suppliers: SupplierDto[]
  isLoading: boolean
  canWrite: boolean
  onEdit: (supplier: SupplierDto) => void
  onToggleActive: (supplier: SupplierDto) => void
}

export function SupplierTable({
  suppliers,
  isLoading,
  canWrite,
  onEdit,
  onToggleActive,
}: SupplierTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando proveedores..." />
      </div>
    )
  }

  if (suppliers.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay proveedores</p>
        <p className="mt-1 text-sm text-slate-400">
          Registra tu primer proveedor o ejecuta el seed de demo
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Proveedor</th>
              <th className="px-4 py-3 font-semibold text-slate-600">RUC</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Contacto</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Estado</th>
              {canWrite && (
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr
                key={supplier.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{supplier.nombre}</p>
                  <p className="text-xs text-slate-400">{supplier.id}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{supplier.ruc || '—'}</td>
                <td className="px-4 py-3">
                  <div className="space-y-1 text-slate-600">
                    {supplier.telefono ? (
                      <p className="flex items-center gap-1.5">
                        <Phone size={13} className="text-slate-400" />
                        {supplier.telefono}
                      </p>
                    ) : null}
                    {supplier.email ? (
                      <p className="flex items-center gap-1.5">
                        <Mail size={13} className="text-slate-400" />
                        {supplier.email}
                      </p>
                    ) : null}
                    {!supplier.telefono && !supplier.email ? '—' : null}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {supplier.activo ? (
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                      Activo
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                      Inactivo
                    </span>
                  )}
                </td>
                {canWrite && (
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(supplier)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(supplier)}
                        className={`rounded-lg p-2 ${
                          supplier.activo
                            ? 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                            : 'text-slate-400 hover:bg-green-50 hover:text-green-600'
                        }`}
                        aria-label={supplier.activo ? 'Desactivar' : 'Activar'}
                      >
                        {supplier.activo ? <PowerOff size={16} /> : <Power size={16} />}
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
