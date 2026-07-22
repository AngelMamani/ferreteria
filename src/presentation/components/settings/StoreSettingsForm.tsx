import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, Building2, Receipt, Save } from 'lucide-react'
import type { StoreSettingsDto } from '@application/dto/SettingsDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

const settingsSchema = z.object({
  nombreComercial: z.string().min(1, 'Nombre comercial obligatorio').max(120),
  razonSocial: z.string().max(160),
  ruc: z.string().regex(/^$|^\d{11}$/, 'El RUC debe tener 11 dígitos'),
  direccion: z.string().max(200),
  telefono: z.string().max(30),
  emailContacto: z.union([z.literal(''), z.string().email('Correo no válido')]),
  simboloMoneda: z.string().min(1, 'Símbolo obligatorio').max(5),
  mensajeBoleta: z.string().max(200),
})

type SettingsFormData = z.infer<typeof settingsSchema>

interface StoreSettingsFormProps {
  settings: StoreSettingsDto
  isLoading: boolean
  isSaving: boolean
  canWrite: boolean
  onSubmit: (data: StoreSettingsDto) => Promise<boolean>
}

export function StoreSettingsForm({
  settings,
  isLoading,
  isSaving,
  canWrite,
  onSubmit,
}: StoreSettingsFormProps) {
  const syncedSnapshotRef = useRef('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  })

  useEffect(() => {
    if (isLoading) return

    const snapshot = JSON.stringify(settings)
    if (syncedSnapshotRef.current === snapshot) return

    reset(settings)
    syncedSnapshotRef.current = snapshot
  }, [settings, reset, isLoading])

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 shadow-sm">
        <LoadingSpinner label="Cargando configuración..." />
      </div>
    )
  }

  const validationSummary = Object.values(errors)
    .map((fieldError) => fieldError?.message)
    .filter(Boolean)
    .join(' · ')

  const handleFormSubmit = handleSubmit(
    async (data: SettingsFormData) => {
      const saved = await onSubmit(data)

      if (saved) {
        syncedSnapshotRef.current = JSON.stringify(data)
        reset(data)
      }
    },
    () => undefined,
  )

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {validationSummary && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          <span>{validationSummary}</span>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Building2 size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Datos de la ferretería</h3>
            <p className="text-sm text-slate-500">Información que aparece en comprobantes y reportes</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Nombre comercial"
            error={errors.nombreComercial?.message}
            disabled={!canWrite}
            {...register('nombreComercial')}
          />
          <Input
            label="Razón social"
            error={errors.razonSocial?.message}
            disabled={!canWrite}
            {...register('razonSocial')}
          />
          <Input
            label="RUC"
            placeholder="20123456789"
            error={errors.ruc?.message}
            disabled={!canWrite}
            {...register('ruc')}
          />
          <Input
            label="Teléfono"
            error={errors.telefono?.message}
            disabled={!canWrite}
            {...register('telefono')}
          />
          <Input
            label="Correo de contacto"
            type="email"
            error={errors.emailContacto?.message}
            disabled={!canWrite}
            {...register('emailContacto')}
          />
          <Input
            label="Dirección"
            error={errors.direccion?.message}
            disabled={!canWrite}
            {...register('direccion')}
          />
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <div className="rounded-lg bg-green-50 p-2 text-green-600">
            <Receipt size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Punto de venta</h3>
            <p className="text-sm text-slate-500">Formato del comprobante y moneda</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Símbolo de moneda"
            placeholder="S/"
            hint="Se usa en toda la aplicación"
            error={errors.simboloMoneda?.message}
            disabled={!canWrite}
            {...register('simboloMoneda')}
          />
          <Input
            label="Mensaje en boleta"
            placeholder="Gracias por su compra"
            error={errors.mensajeBoleta?.message}
            disabled={!canWrite}
            {...register('mensajeBoleta')}
          />
        </div>
      </section>

      {canWrite && (
        <div className="flex justify-end">
          <Button type="submit" isLoading={isSaving}>
            <Save size={16} />
            Guardar cambios
          </Button>
        </div>
      )}
    </form>
  )
}
