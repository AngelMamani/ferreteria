import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'
import { container } from '@infrastructure/di/container.ts'

export function useSuppliers(onlyActive = false) {
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadSuppliers = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.listSuppliersUseCase.execute(onlyActive)
      setSuppliers(result)
    } catch {
      setError('No se pudieron cargar los proveedores')
    } finally {
      setIsLoading(false)
    }
  }, [onlyActive])

  useEffect(() => {
    loadSuppliers()
  }, [loadSuppliers])

  const createSupplier = useCallback(
    async (data: { nombre: string; ruc?: string; telefono?: string; email?: string }) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.createSupplierUseCase.execute(data)
        setSuccessMessage('Proveedor creado correctamente')
        await loadSuppliers()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al crear proveedor')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadSuppliers],
  )

  const updateSupplier = useCallback(
    async (
      id: string,
      data: { ruc?: string; telefono?: string; email?: string; activo: boolean },
    ) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.updateSupplierUseCase.execute(id, data)
        setSuccessMessage('Proveedor actualizado correctamente')
        await loadSuppliers()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al actualizar proveedor')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadSuppliers],
  )

  const deactivateSupplier = useCallback(
    async (supplier: SupplierDto) => {
      return updateSupplier(supplier.id, {
        ruc: supplier.ruc ?? undefined,
        telefono: supplier.telefono ?? undefined,
        email: supplier.email ?? undefined,
        activo: false,
      })
    },
    [updateSupplier],
  )

  const activateSupplier = useCallback(
    async (supplier: SupplierDto) => {
      return updateSupplier(supplier.id, {
        ruc: supplier.ruc ?? undefined,
        telefono: supplier.telefono ?? undefined,
        email: supplier.email ?? undefined,
        activo: true,
      })
    },
    [updateSupplier],
  )

  return {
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
  }
}
