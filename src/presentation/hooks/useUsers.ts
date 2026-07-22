import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { UserDto, UserSummaryDto } from '@application/dto/UserDto.ts'
import { UserRole } from '@domain/enums/UserRole.ts'
import { container } from '@infrastructure/di/container.ts'
import { useAuthStore } from '@presentation/store/authStore.ts'

const EMPTY_SUMMARY: UserSummaryDto = {
  total: 0,
  activos: 0,
  inactivos: 0,
  porRol: {
    [UserRole.Admin]: 0,
    [UserRole.Cajero]: 0,
    [UserRole.Almacen]: 0,
  },
}

export function useUsers() {
  const actorUserId = useAuthStore((state) => state.user?.id ?? '')
  const [users, setUsers] = useState<UserDto[]>([])
  const [summary, setSummary] = useState<UserSummaryDto>(EMPTY_SUMMARY)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.listUsersUseCase.execute()
      setUsers(result.users)
      setSummary(result.summary)
    } catch {
      setError('No se pudieron cargar los usuarios')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const createUser = useCallback(
    async (data: { nombre: string; email: string; password: string; rol: UserRole }) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.createUserUseCase.execute(data)
        setSuccessMessage('Usuario creado correctamente')
        await loadUsers()
        return true
      } catch (err) {
        setError(getErrorMessage(err, 'Error al crear usuario'))
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadUsers],
  )

  const updateUser = useCallback(
    async (
      id: string,
      data: { nombre: string; rol: UserRole; activo: boolean },
    ) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.updateUserUseCase.execute(id, {
          ...data,
          actorUserId,
        })
        setSuccessMessage('Usuario actualizado correctamente')
        await loadUsers()
        return true
      } catch (err) {
        setError(getErrorMessage(err, 'Error al actualizar usuario'))
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [actorUserId, loadUsers],
  )

  const toggleActive = useCallback(
    async (user: UserDto) => {
      return updateUser(user.id, {
        nombre: user.nombre,
        rol: user.rol,
        activo: !user.activo,
      })
    },
    [updateUser],
  )

  return {
    users,
    summary,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadUsers,
    createUser,
    updateUser,
    toggleActive,
  }
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof BusinessRuleError) return err.message
  if (err instanceof Error && err.message) return err.message
  return fallback
}
