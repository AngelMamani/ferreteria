import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { ClientDto } from '@application/dto/ClientDto.ts'
import { container } from '@infrastructure/di/container.ts'

export function useClients(onlyActive = false) {
  const [clients, setClients] = useState<ClientDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadClients = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.listClientsUseCase.execute(onlyActive)
      setClients(result)
    } catch {
      setError('No se pudieron cargar los clientes')
    } finally {
      setIsLoading(false)
    }
  }, [onlyActive])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  const createClient = useCallback(
    async (data: { nombreCompleto: string; dni: string; telefono?: string }) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.createClientUseCase.execute(data)
        setSuccessMessage('Cliente registrado correctamente')
        await loadClients()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al registrar cliente')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadClients],
  )

  const updateClient = useCallback(
    async (
      id: string,
      data: { nombreCompleto: string; telefono?: string; activo: boolean },
    ) => {
      setIsSaving(true)
      setError(null)

      try {
        await container.updateClientUseCase.execute(id, data)
        setSuccessMessage('Cliente actualizado correctamente')
        await loadClients()
        return true
      } catch (err) {
        setError(err instanceof BusinessRuleError ? err.message : 'Error al actualizar cliente')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [loadClients],
  )

  const deactivateClient = useCallback(
    async (client: ClientDto) => {
      return updateClient(client.id, {
        nombreCompleto: client.nombreCompleto,
        telefono: client.telefono ?? undefined,
        activo: false,
      })
    },
    [updateClient],
  )

  const activateClient = useCallback(
    async (client: ClientDto) => {
      return updateClient(client.id, {
        nombreCompleto: client.nombreCompleto,
        telefono: client.telefono ?? undefined,
        activo: true,
      })
    },
    [updateClient],
  )

  return {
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
  }
}
