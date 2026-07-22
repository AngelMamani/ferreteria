import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import type { ClientDto } from '@application/dto/ClientDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'

const clientSchema = z.object({
  nombreCompleto: z.string().min(1, 'Nombre obligatorio').max(120, 'Máximo 120 caracteres'),
  dni: z.string().regex(/^\d{8}$/, 'El DNI debe tener 8 dígitos'),
  telefono: z.string().max(15, 'Máximo 15 caracteres').optional().or(z.literal('')),
})

type ClientFormData = z.infer<typeof clientSchema>

interface ClientFormModalProps {
  isOpen: boolean
  client: ClientDto | null
  isSaving: boolean
  onClose: () => void
  onSubmit: (data: ClientFormData) => Promise<boolean>
}

export function ClientFormModal({
  isOpen,
  client,
  isSaving,
  onClose,
  onSubmit,
}: ClientFormModalProps) {
  const isEditing = Boolean(client)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      nombreCompleto: '',
      dni: '',
      telefono: '',
    },
  })

  useEffect(() => {
    if (isOpen && client) {
      reset({
        nombreCompleto: client.nombreCompleto,
        dni: client.dni,
        telefono: client.telefono ?? '',
      })
    } else if (isOpen) {
      reset({
        nombreCompleto: '',
        dni: '',
        telefono: '',
      })
    }
  }, [isOpen, client, reset])

  if (!isOpen) return null

  const handleFormSubmit = async (data: ClientFormData) => {
    const success = await onSubmit(data)
    if (success) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Editar cliente' : 'Nuevo cliente'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 p-6">
          <Input
            label="Nombre completo"
            placeholder="Ej: Juan Carlos Mendoza López"
            error={errors.nombreCompleto?.message}
            {...register('nombreCompleto')}
          />

          <Input
            label="DNI"
            placeholder="72345678"
            maxLength={8}
            disabled={isEditing}
            error={errors.dni?.message}
            {...register('dni')}
          />

          <Input
            label="Teléfono (opcional)"
            placeholder="984111222"
            error={errors.telefono?.message}
            {...register('telefono')}
          />

          <div className="flex gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" isLoading={isSaving}>
              {isEditing ? 'Guardar cambios' : 'Registrar cliente'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
