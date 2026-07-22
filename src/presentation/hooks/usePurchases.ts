import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type {
  CreatePurchaseRequestDto,
  PurchaseDto,
  PurchaseSummaryDto,
} from '@application/dto/PurchaseDto.ts'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'
import type { ProductDto } from '@application/dto/PosDto.ts'
import { container } from '@infrastructure/di/container.ts'
import { useAuthStore } from '@presentation/store/authStore.ts'

export function usePurchases() {
  const user = useAuthStore((s) => s.user)
  const [purchases, setPurchases] = useState<PurchaseDto[]>([])
  const [summary, setSummary] = useState<PurchaseSummaryDto>({
    totalCompras: 0,
    montoTotal: 0,
    productosIngresados: 0,
  })
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadPurchases = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [purchaseData, supplierData] = await Promise.all([
        container.listPurchasesUseCase.execute(),
        container.listSuppliersUseCase.execute(true),
      ])

      setPurchases(purchaseData.purchases)
      setSummary(purchaseData.summary)
      setSuppliers(supplierData)
    } catch {
      setError('No se pudieron cargar las compras')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPurchases()
  }, [loadPurchases])

  const createPurchase = useCallback(
    async (data: Omit<CreatePurchaseRequestDto, 'registradoPorId' | 'registradoPorNombre'>) => {
      if (!user) return false

      setIsSaving(true)
      setError(null)

      try {
        await container.createPurchaseUseCase.execute({
          ...data,
          registradoPorId: user.id,
          registradoPorNombre: user.nombre,
        })
        setSuccessMessage('Compra registrada e inventario actualizado')
        await loadPurchases()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al registrar compra')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [user, loadPurchases],
  )

  const searchProducts = useCallback(async (query: string): Promise<ProductDto[]> => {
    return container.searchProductsUseCase.execute(query)
  }, [])

  return {
    purchases,
    summary,
    suppliers,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadPurchases,
    createPurchase,
    searchProducts,
  }
}
