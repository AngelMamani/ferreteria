import { Edit2, Phone, Power, PowerOff } from 'lucide-react'
import type { ClientDto } from '@application/dto/ClientDto.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface ClientTableProps {
  clients: ClientDto[]
  isLoading: boolean
  canWrite: boolean
  onEdit: (client: ClientDto) => void
  onToggleActive: (client: ClientDto) => void
}

export function ClientTable({
  clients,
  isLoading,
  canWrite,
  onEdit,
  onToggleActive,
}: ClientTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando clientes..." />
      </div>
    )
  }

  if (clients.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay clientes registrados</p>
        <p className="mt-1 text-sm text-slate-400">
          Registra a tus caseros frecuentes de la ferretería
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Nombre completo</th>
              <th className="px-4 py-3 font-semibold text-slate-600">DNI</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Teléfono</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Estado</th>
              {canWrite && (
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr
                key={client.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
              >
                <td className="px-4 py-3 font-medium text-slate-800">{client.nombreCompleto}</td>
                <td className="px-4 py-3 font-mono text-slate-600">{client.dni}</td>
                <td className="px-4 py-3 text-slate-600">
                  {client.telefono ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone size={13} className="text-slate-400" />
                      {client.telefono}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-4 py-3">
                  {client.activo ? (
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
                        onClick={() => onEdit(client)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(client)}
                        className={`rounded-lg p-2 ${
                          client.activo
                            ? 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                            : 'text-slate-400 hover:bg-green-50 hover:text-green-600'
                        }`}
                        aria-label={client.activo ? 'Desactivar' : 'Activar'}
                      >
                        {client.activo ? <PowerOff size={16} /> : <Power size={16} />}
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
