import { useCallback, useEffect, useState } from 'react'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { StoreSettingsDto } from '@application/dto/SettingsDto.ts'
import { container } from '@infrastructure/di/container.ts'
import { useSettingsStore } from '@presentation/store/settingsStore.ts'

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof BusinessRuleError) {
    return error.message
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}

export function useStoreSettings(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true
  const settings = useSettingsStore((state) => state.settings)
  const isLoaded = useSettingsStore((state) => state.isLoaded)
  const setSettings = useSettingsStore((state) => state.setSettings)

  const [isLoading, setIsLoading] = useState(!isLoaded)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadSettings = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.getStoreSettingsUseCase.execute()
      setSettings(result)
      return result
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo cargar la configuración'))
      return null
    } finally {
      setIsLoading(false)
    }
  }, [setSettings])

  useEffect(() => {
    if (autoLoad && !isLoaded) {
      void loadSettings()
    } else if (isLoaded) {
      setIsLoading(false)
    }
  }, [autoLoad, isLoaded, loadSettings])

  const saveSettings = useCallback(
    async (data: StoreSettingsDto) => {
      setIsSaving(true)
      setError(null)
      setSuccessMessage(null)

      try {
        const result = await container.updateStoreSettingsUseCase.execute(data)
        setSettings(result)
        setSuccessMessage('Configuración guardada correctamente')
        return true
      } catch (err) {
        setError(getErrorMessage(err, 'Error al guardar la configuración'))
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [setSettings],
  )

  return {
    settings,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadSettings,
    saveSettings,
  }
}
