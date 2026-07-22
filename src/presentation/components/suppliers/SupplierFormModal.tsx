import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'

const supplierSchema = z.object({
  nombre: z.string().min(1, 'Nombre obligatorio').max(120, 'Máximo 120 caracteres'),
  ruc: z
    .string()
    .regex(/^\d{11}$/, 'El RUC debe tener 11 dígitos')
    .optional()
    .or(z.literal('')),
  telefono: z.string().max(15, 'Máximo 15 caracteres').optional(),
  email: z.string().email('Correo inválido').optional().or(z.literal('')),
})

type SupplierFormData = z.infer<typeof supplierSchema>

interface SupplierFormModalProps {
  isOpen: boolean
  supplier: SupplierDto | null
  isSaving: boolean
  onClose: () => void
  onSubmit: (data: SupplierFormData) => Promise<boolean>
}

export function SupplierFormModal({
  isOpen,
  supplier,
  isSaving,
  onClose,
  onSubmit,
}: SupplierFormModalProps) {
  const isEditing = Boolean(supplier)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      nombre: '',
      ruc: '',
      telefono: '',
      email: '',
    },
  })

  useEffect(() => {
    if (isOpen && supplier) {
      reset({
        nombre: supplier.nombre,
        ruc: supplier.ruc ?? '',
        telefono: supplier.telefono ?? '',
        email: supplier.email ?? '',
      })
    } else if (isOpen) {
      reset({
        nombre: '',
        ruc: '',
        telefono: '',
        email: '',
      })
    }
  }, [isOpen, supplier, reset])

  if (!isOpen) return null

  const handleFormSubmit = async (data: SupplierFormData) => {
    const success = await onSubmit(data)
    if (success) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Editar proveedor' : 'Nuevo proveedor'}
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
            label="Nombre / Razón social"
            placeholder="Ej: Distribuidora FerreMax S.A.C."
            disabled={isEditing}
            error={errors.nombre?.message}
            {...register('nombre')}
          />

          <Input
            label="RUC (opcional)"
            placeholder="20123456789"
            maxLength={11}
            error={errors.ruc?.message}
            {...register('ruc')}
          />

          <Input
            label="Teléfono (opcional)"
            placeholder="984111222"
            error={errors.telefono?.message}
            {...register('telefono')}
          />

          <Input
            label="Correo (opcional)"
            placeholder="ventas@proveedor.pe"
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="flex gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" isLoading={isSaving}>
              {isEditing ? 'Guardar cambios' : 'Crear proveedor'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
