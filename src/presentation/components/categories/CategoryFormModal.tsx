import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import type { CategoryDto } from '@application/dto/CategoryDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'

const categorySchema = z.object({
  nombre: z.string().min(1, 'Nombre obligatorio').max(60, 'Máximo 60 caracteres'),
  descripcion: z.string().max(200, 'Máximo 200 caracteres').optional(),
})

type CategoryFormData = z.infer<typeof categorySchema>

interface CategoryFormModalProps {
  isOpen: boolean
  category: CategoryDto | null
  isSaving: boolean
  onClose: () => void
  onSubmit: (data: CategoryFormData) => Promise<boolean>
}

export function CategoryFormModal({
  isOpen,
  category,
  isSaving,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const isEditing = Boolean(category)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      nombre: '',
      descripcion: '',
    },
  })

  useEffect(() => {
    if (isOpen && category) {
      reset({
        nombre: category.nombre,
        descripcion: category.descripcion ?? '',
      })
    } else if (isOpen) {
      reset({
        nombre: '',
        descripcion: '',
      })
    }
  }, [isOpen, category, reset])

  if (!isOpen) return null

  const handleFormSubmit = async (data: CategoryFormData) => {
    const success = await onSubmit(data)
    if (success) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Editar categoría' : 'Nueva categoría'}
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
            label="Nombre"
            placeholder="Ej: Herramientas"
            disabled={isEditing}
            error={errors.nombre?.message}
            {...register('nombre')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Descripción (opcional)</label>
            <textarea
              rows={3}
              placeholder="Describe qué productos incluye esta categoría"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              {...register('descripcion')}
            />
            {errors.descripcion?.message && (
              <p className="text-sm text-red-600">{errors.descripcion.message}</p>
            )}
          </div>

          <div className="flex gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" isLoading={isSaving}>
              {isEditing ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
