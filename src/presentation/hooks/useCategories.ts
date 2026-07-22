import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { CategoryDto } from '@application/dto/CategoryDto.ts'
import { container } from '@infrastructure/di/container.ts'

export function useCategories(onlyActive = false) {
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadCategories = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.listCategoriesUseCase.execute(onlyActive)
      setCategories(result)
    } catch {
      setError('No se pudieron cargar las categorías')
    } finally {
      setIsLoading(false)
    }
  }, [onlyActive])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const createCategory = useCallback(
    async (data: { nombre: string; descripcion?: string }) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.createCategoryUseCase.execute(data)
        setSuccessMessage('Categoría creada correctamente')
        await loadCategories()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al crear categoría')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadCategories],
  )

  const updateCategory = useCallback(
    async (id: string, data: { descripcion?: string; activo: boolean }) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.updateCategoryUseCase.execute(id, data)
        setSuccessMessage('Categoría actualizada correctamente')
        await loadCategories()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al actualizar categoría')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadCategories],
  )

  const deactivateCategory = useCallback(
    async (category: CategoryDto) => {
      return updateCategory(category.id, {
        descripcion: category.descripcion ?? undefined,
        activo: false,
      })
    },
    [updateCategory],
  )

  const activateCategory = useCallback(
    async (category: CategoryDto) => {
      return updateCategory(category.id, {
        descripcion: category.descripcion ?? undefined,
        activo: true,
      })
    },
    [updateCategory],
  )

  return {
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
  }
}
