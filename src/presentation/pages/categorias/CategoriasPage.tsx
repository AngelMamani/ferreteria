import { useState } from 'react'
import { AlertCircle, CheckCircle2, RefreshCw, Tags } from 'lucide-react'
import { CategoryTable } from '@presentation/components/categories/CategoryTable.tsx'
import { CategoryFormModal } from '@presentation/components/categories/CategoryFormModal.tsx'
import { useCategories } from '@presentation/hooks/useCategories.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import type { CategoryDto } from '@application/dto/CategoryDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'

export function CategoriasPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('inventario:write')

  const {
    categories,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadCategories,
    createCategory,
    updateCategory,
    deactivateCategory,
    activateCategory,
  } = useCategories()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null)

  const handleOpenCreate = () => {
    setEditingCategory(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (category: CategoryDto) => {
    setEditingCategory(category)
    setIsModalOpen(true)
  }

  const handleToggleActive = async (category: CategoryDto) => {
    if (category.activo) {
      await deactivateCategory(category)
    } else {
      await activateCategory(category)
    }
  }

  const handleFormSubmit = async (data: { nombre: string; descripcion?: string }) => {
    if (editingCategory) {
      return updateCategory(editingCategory.id, {
        descripcion: data.descripcion,
        activo: editingCategory.activo,
      })
    }

    return createCategory(data)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Tags size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Categorías</h2>
            <p className="text-sm text-slate-500">
              Administra las categorías disponibles para tus productos
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadCategories}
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

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {categories.length} categoría{categories.length === 1 ? '' : 's'}{' '}
          registrada{categories.length === 1 ? '' : 's'}
        </p>
        {canWrite && (
          <Button onClick={handleOpenCreate}>+ Nueva categoría</Button>
        )}
      </div>

      <CategoryTable
        categories={categories}
        isLoading={isLoading}
        canWrite={canWrite}
        onEdit={handleOpenEdit}
        onToggleActive={handleToggleActive}
      />

      <CategoryFormModal
        isOpen={isModalOpen}
        category={editingCategory}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  )
}
