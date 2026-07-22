import { AlertCircle, CheckCircle2, RefreshCw, Settings } from 'lucide-react'
import { StoreSettingsForm } from '@presentation/components/settings/StoreSettingsForm.tsx'
import { useStoreSettings } from '@presentation/hooks/useStoreSettings.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'

export function ConfiguracionPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('configuracion:write')

  const {
    settings,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadSettings,
    saveSettings,
  } = useStoreSettings({ autoLoad: true })

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Settings size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Configuración</h2>
            <p className="text-sm text-slate-500">
              Datos de la ferretería y parámetros del punto de venta
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadSettings}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={14} />
          Actualizar
        </button>
      </div>

      {!canWrite && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Solo lectura. Contacta a un administrador para modificar la configuración.
        </div>
      )}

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

      <StoreSettingsForm
        settings={settings}
        isLoading={isLoading}
        isSaving={isSaving}
        canWrite={canWrite}
        onSubmit={saveSettings}
      />
    </div>
  )
}
