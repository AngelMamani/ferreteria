import { useState } from 'react'
import { AlertCircle, Building2, CheckCircle2, RefreshCw } from 'lucide-react'
import { SupplierTable } from '@presentation/components/suppliers/SupplierTable.tsx'
import { SupplierFormModal } from '@presentation/components/suppliers/SupplierFormModal.tsx'
import { useSuppliers } from '@presentation/hooks/useSuppliers.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'

export function ProveedoresPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('proveedores:write')

  const {
    suppliers,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadSuppliers,
    createSupplier,
    updateSupplier,
    deactivateSupplier,
    activateSupplier,
  } = useSuppliers()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<SupplierDto | null>(null)

  const activeCount = suppliers.filter((supplier) => supplier.activo).length

  const handleOpenCreate = () => {
    setEditingSupplier(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (supplier: SupplierDto) => {
    setEditingSupplier(supplier)
    setIsModalOpen(true)
  }

  const handleToggleActive = async (supplier: SupplierDto) => {
    if (supplier.activo) {
      await deactivateSupplier(supplier)
    } else {
      await activateSupplier(supplier)
    }
  }

  const handleFormSubmit = async (data: {
    nombre: string
    ruc?: string
    telefono?: string
    email?: string
  }) => {
    if (editingSupplier) {
      return updateSupplier(editingSupplier.id, {
        ruc: data.ruc,
        telefono: data.telefono,
        email: data.email,
        activo: editingSupplier.activo,
      })
    }

    return createSupplier(data)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Building2 size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Proveedores</h2>
            <p className="text-sm text-slate-500">
              Administra los proveedores disponibles para registrar compras
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadSuppliers}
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
          <p className="mt-1 text-2xl font-bold text-slate-800">{suppliers.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Activos</p>
          <p className="mt-1 text-2xl font-bold text-green-700">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Inactivos</p>
          <p className="mt-1 text-2xl font-bold text-slate-600">{suppliers.length - activeCount}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {suppliers.length} proveedor{suppliers.length === 1 ? '' : 'es'} registrado
          {suppliers.length === 1 ? '' : 's'}
        </p>
        {canWrite && (
          <Button onClick={handleOpenCreate}>+ Nuevo proveedor</Button>
        )}
      </div>

      <SupplierTable
        suppliers={suppliers}
        isLoading={isLoading}
        canWrite={canWrite}
        onEdit={handleOpenEdit}
        onToggleActive={handleToggleActive}
      />

      <SupplierFormModal
        isOpen={isModalOpen}
        supplier={editingSupplier}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  )
}
