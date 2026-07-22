import { useState } from 'react'
import { AlertCircle, CheckCircle2, Package, RefreshCw } from 'lucide-react'
import { InventoryStats } from '@presentation/components/inventory/InventoryStats.tsx'
import { InventoryToolbar } from '@presentation/components/inventory/InventoryToolbar.tsx'
import { ProductTable } from '@presentation/components/inventory/ProductTable.tsx'
import { ProductFormModal } from '@presentation/components/inventory/ProductFormModal.tsx'
import { useInventory } from '@presentation/hooks/useInventory.ts'
import { useCategories } from '@presentation/hooks/useCategories.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import type { ProductDetailDto } from '@application/dto/PosDto.ts'

export function InventarioPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('inventario:write')

  const {
    products,
    stats,
    isLoading,
    isSaving,
    searchQuery,
    filter,
    error,
    successMessage,
    setSearchQuery,
    setFilter,
    setError,
    setSuccessMessage,
    loadProducts,
    createProduct,
    updateProduct,
    deactivateProduct,
    activateProduct,
    deleteProduct,
  } = useInventory()

  const { categories: activeCategories } = useCategories(true)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductDetailDto | null>(null)

  const handleOpenCreate = () => {
    setEditingProduct(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (product: ProductDetailDto) => {
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const handleToggleActive = async (product: ProductDetailDto) => {
    if (product.activo) {
      await deactivateProduct(product)
    } else {
      await activateProduct(product)
    }
  }

  const handleFormSubmit = async (data: {
    nombre: string
    precioVenta: number
    precioCosto: number
    stock: number
    stockMinimo: number
    unidadMedida: string
    categoria: string
  }) => {
    if (editingProduct) {
      return updateProduct(editingProduct.id, {
        nombre: data.nombre,
        precioVenta: data.precioVenta,
        precioCosto: data.precioCosto,
        stock: data.stock,
        stockMinimo: data.stockMinimo,
        unidadMedida: data.unidadMedida,
        categoria: data.categoria,
        activo: editingProduct.activo,
      })
    }

    return createProduct(data)
  }

  const handleDelete = async (product: ProductDetailDto) => {
    const confirmed = window.confirm(
      `¿Eliminar permanentemente "${product.nombre}"?\n\nEsta acción no se puede deshacer.`,
    )
    if (!confirmed) return
    await deleteProduct(product.id)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
            <Package size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Productos</h2>
            <p className="text-sm text-slate-500">
              Gestiona productos, stock, precios y categorías asignadas
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadProducts}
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
          <button type="button" onClick={() => setError(null)} className="text-red-500">
            ✕
          </button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          <span className="flex-1">{successMessage}</span>
          <button type="button" onClick={() => setSuccessMessage(null)} className="text-green-500">
            ✕
          </button>
        </div>
      )}

      <InventoryStats stats={stats} />

      <InventoryToolbar
        searchQuery={searchQuery}
        filter={filter}
        onSearchChange={setSearchQuery}
        onFilterChange={setFilter}
        onAddClick={handleOpenCreate}
        canWrite={canWrite}
      />

      <ProductTable
        products={products}
        isLoading={isLoading}
        canWrite={canWrite}
        onEdit={handleOpenEdit}
        onToggleActive={handleToggleActive}
        onDelete={handleDelete}
      />

      <ProductFormModal
        isOpen={isModalOpen}
        product={editingProduct}
        categories={activeCategories}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  )
}
