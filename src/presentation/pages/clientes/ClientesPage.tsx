import { useState } from 'react'
import { AlertCircle, CheckCircle2, RefreshCw, Users } from 'lucide-react'
import { ClientTable } from '@presentation/components/clients/ClientTable.tsx'
import { ClientFormModal } from '@presentation/components/clients/ClientFormModal.tsx'
import { useClients } from '@presentation/hooks/useClients.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import type { ClientDto } from '@application/dto/ClientDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'

export function ClientesPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('clientes:write')

  const {
    clients,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadClients,
    createClient,
    updateClient,
    deactivateClient,
    activateClient,
  } = useClients()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<ClientDto | null>(null)

  const activeCount = clients.filter((client) => client.activo).length

  const handleOpenCreate = () => {
    setEditingClient(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (client: ClientDto) => {
    setEditingClient(client)
    setIsModalOpen(true)
  }

  const handleToggleActive = async (client: ClientDto) => {
    if (client.activo) {
      await deactivateClient(client)
    } else {
      await activateClient(client)
    }
  }

  const handleFormSubmit = async (data: {
    nombreCompleto: string
    dni: string
    telefono?: string
  }) => {
    if (editingClient) {
      return updateClient(editingClient.id, {
        nombreCompleto: data.nombreCompleto,
        telefono: data.telefono,
        activo: editingClient.activo,
      })
    }

    return createClient(data)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Users size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Clientes</h2>
            <p className="text-sm text-slate-500">
              Registra a tus caseros frecuentes con nombre, DNI y teléfono opcional
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadClients}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={14} />
          Actualizar
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          <span className="flex-1">{successMessage}</span>
          <button type="button" onClick={() => setSuccessMessage(null)}>✕</button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total registrados</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">{clients.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Activos</p>
          <p className="mt-1 text-2xl font-bold text-green-700">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Inactivos</p>
          <p className="mt-1 text-2xl font-bold text-slate-600">{clients.length - activeCount}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {clients.length} cliente{clients.length === 1 ? '' : 's'} registrado
          {clients.length === 1 ? '' : 's'}
        </p>
        {canWrite && (
          <Button onClick={handleOpenCreate}>+ Nuevo cliente</Button>
        )}
      </div>

      <ClientTable
        clients={clients}
        isLoading={isLoading}
        canWrite={canWrite}
        onEdit={handleOpenEdit}
        onToggleActive={handleToggleActive}
      />

      <ClientFormModal
        isOpen={isModalOpen}
        client={editingClient}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  )
}
