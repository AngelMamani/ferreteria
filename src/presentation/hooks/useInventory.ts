import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type {
  ProductDetailDto,
  InventoryStatsDto,
  CreateProductRequestDto,
  UpdateProductRequestDto,
} from '@application/dto/PosDto.ts'
import { container } from '@infrastructure/di/container.ts'
import type { StockStatusFilter } from '@shared/constants/inventory.constants.ts'
import { STOCK_STATUS } from '@shared/constants/inventory.constants.ts'

export function useInventory() {
  const [products, setProducts] = useState<ProductDetailDto[]>([])
  const [stats, setStats] = useState<InventoryStatsDto>({
    total: 0,
    activos: 0,
    stockBajo: 0,
    sinStock: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<StockStatusFilter>(STOCK_STATUS.ALL)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.listProductsUseCase.execute(searchQuery, filter)
      setProducts(result.products)
      setStats(result.stats)
    } catch {
      setError('No se pudieron cargar los productos')
    } finally {
      setIsLoading(false)
    }
  }, [searchQuery, filter])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const createProduct = useCallback(
    async (data: CreateProductRequestDto) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.createProductUseCase.execute(data)
        setSuccessMessage('Producto creado correctamente')
        await loadProducts()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al crear producto')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadProducts],
  )

  const updateProduct = useCallback(
    async (id: string, data: UpdateProductRequestDto) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.updateProductUseCase.execute(id, data)
        setSuccessMessage('Producto actualizado correctamente')
        await loadProducts()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al actualizar producto')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadProducts],
  )

  const deactivateProduct = useCallback(
    async (product: ProductDetailDto) => {
      return updateProduct(product.id, {
        nombre: product.nombre,
        precioVenta: product.precioVenta,
        precioCosto: product.precioCosto,
        stock: product.stock,
        stockMinimo: product.stockMinimo,
        unidadMedida: product.unidadMedida,
        categoria: product.categoria,
        activo: false,
      })
    },
    [updateProduct],
  )

  const activateProduct = useCallback(
    async (product: ProductDetailDto) => {
      return updateProduct(product.id, {
        nombre: product.nombre,
        precioVenta: product.precioVenta,
        precioCosto: product.precioCosto,
        stock: product.stock,
        stockMinimo: product.stockMinimo,
        unidadMedida: product.unidadMedida,
        categoria: product.categoria,
        activo: true,
      })
    },
    [updateProduct],
  )

  const deleteProduct = useCallback(
    async (id: string) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.deleteProductUseCase.execute(id)
        setSuccessMessage('Producto eliminado permanentemente')
        await loadProducts()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al eliminar producto')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadProducts],
  )

  return {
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
  }
}
