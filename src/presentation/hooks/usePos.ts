import { useCallback, useEffect, useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import { InsufficientStockError } from '@domain/errors/BusinessErrors.ts'
import type { ProductDto } from '@application/dto/PosDto.ts'
import type { ClientDto } from '@application/dto/ClientDto.ts'
import { container } from '@infrastructure/di/container.ts'
import { usePosStore } from '@presentation/store/posStore.ts'
import { useAuthStore } from '@presentation/store/authStore.ts'

export function usePos() {
  const [products, setProducts] = useState<ProductDto[]>([])
  const [clients, setClients] = useState<ClientDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const user = useAuthStore((s) => s.user)
  const posStore = usePosStore()

  const loadProducts = useCallback(async (query = '') => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.searchProductsUseCase.execute(query)
      setProducts(result)
    } catch {
      setError('No se pudieron cargar los productos')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const loadClients = useCallback(async () => {
    try {
      const result = await container.listClientsUseCase.execute(true)
      setClients(result)
    } catch {
      setClients([])
    }
  }, [])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  const handleSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query)
      await loadProducts(query)
    },
    [loadProducts],
  )

  const handleScanCode = useCallback(
    async (codigo: string) => {
      const product = await container.getProductByCodeUseCase.execute(codigo)
      if (product) {
        posStore.addProduct(product)
        setSearchQuery('')
      } else {
        setError(`Producto con código "${codigo}" no encontrado`)
      }
    },
    [posStore],
  )

  const checkout = useCallback(async () => {
    if (!user) return

    setIsProcessing(true)
    setError(null)

    try {
      const sale = await container.createSaleUseCase.execute({
        items: posStore.cartItems,
        descuento: posStore.descuento,
        metodoPago: posStore.metodoPago,
        vendedorId: user.id,
        vendedorNombre: user.nombre,
        clienteId: posStore.selectedClient?.id,
      })

      posStore.setLastSale(sale)
      posStore.clearCart()
      posStore.setCheckoutOpen(false)
      posStore.setReceiptOpen(true)
      await loadProducts(searchQuery)
    } catch (err) {
      const message = getCheckoutErrorMessage(err)
      setError(message)
    } finally {
      setIsProcessing(false)
    }
  }, [user, posStore, loadProducts, searchQuery])

  return {
    products,
    clients,
    isLoading,
    searchQuery,
    error,
    isProcessing,
    setError,
    handleSearch,
    handleScanCode,
    checkout,
    reloadProducts: () => loadProducts(searchQuery),
    ...posStore,
    summary: posStore.getSummary(),
  }
}

function getCheckoutErrorMessage(err: unknown): string {
  if (err instanceof BusinessRuleError || err instanceof InsufficientStockError) {
    return err.message
  }

  if (err instanceof FirebaseError) {
    if (err.code === 'permission-denied') {
      return 'Sin permisos para registrar la venta. Verifica las reglas de Firestore.'
    }
    return err.message
  }

  if (err instanceof Error && err.message) {
    return err.message
  }

  return 'Error al procesar la venta'
}
