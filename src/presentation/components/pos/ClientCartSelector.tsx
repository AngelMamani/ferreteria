import { useEffect, useState } from 'react'
import { Search, Star, User, X } from 'lucide-react'
import type { ClientDto } from '@application/dto/ClientDto.ts'
import type { SelectedClientDto } from '@application/dto/PosDto.ts'

interface ClientCartSelectorProps {
  clients: ClientDto[]
  selectedClient: SelectedClientDto | null
  onSelectClient: (client: SelectedClientDto | null) => void
}

export function ClientCartSelector({
  clients,
  selectedClient,
  onSelectClient,
}: ClientCartSelectorProps) {
  const [dniQuery, setDniQuery] = useState('')
  const [lookupError, setLookupError] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedClient) {
      setDniQuery('')
      setLookupError(null)
    }
  }, [selectedClient])

  const handleSearchByDni = () => {
    const normalized = dniQuery.trim()

    if (!/^\d{8}$/.test(normalized)) {
      setLookupError('Ingresa un DNI válido de 8 dígitos')
      return
    }

    const client = clients.find((item) => item.dni === normalized)

    if (!client) {
      setLookupError('No encontramos un cliente casero con ese DNI')
      onSelectClient(null)
      return
    }

    onSelectClient({
      id: client.id,
      nombreCompleto: client.nombreCompleto,
      dni: client.dni,
    })
    setLookupError(null)
  }

  if (selectedClient) {
    return (
      <div className="mb-3 rounded-xl border border-purple-200 bg-purple-50 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-purple-700">
              <Star size={12} className="fill-purple-500 text-purple-500" />
              Cliente casero
            </div>
            <p className="truncate text-sm font-semibold text-slate-800">
              {selectedClient.nombreCompleto}
            </p>
            <p className="text-xs text-slate-500">DNI {selectedClient.dni}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelectClient(null)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
            aria-label="Quitar cliente"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="mb-2 flex items-center gap-2">
        <User size={16} className="text-purple-600" />
        <p className="text-sm font-medium text-slate-700">Cliente casero (opcional)</p>
      </div>

      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={8}
            value={dniQuery}
            onChange={(e) => {
              setDniQuery(e.target.value.replace(/\D/g, ''))
              setLookupError(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSearchByDni()
              }
            }}
            placeholder="Buscar por DNI"
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSearchByDni}
            className="flex items-center gap-1 rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700"
          >
            <Search size={14} />
            Buscar
          </button>
        </div>

        {lookupError && <p className="text-xs text-red-600">{lookupError}</p>}
        {clients.length === 0 && (
          <p className="text-xs text-slate-400">
            No hay clientes activos. Regístralos en Clientes o ejecuta el seed.
          </p>
        )}
      </div>
    </div>
  )
}
