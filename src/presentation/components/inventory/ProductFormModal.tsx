import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import type { ProductDetailDto } from '@application/dto/PosDto.ts'
import type { CategoryDto } from '@application/dto/CategoryDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'
import { PRODUCT_UNITS } from '@shared/constants/inventory.constants.ts'
import { buildProductCodePrefix } from '@shared/utils/productCode.ts'

const productSchema = z.object({
  nombre: z.string().min(1, 'Nombre obligatorio').max(120, 'Máximo 120 caracteres'),
  precioVenta: z.number({ error: 'Precio inválido' }).min(0, 'Precio inválido'),
  precioCosto: z.number({ error: 'Costo inválido' }).min(0, 'Costo inválido'),
  stock: z.number({ error: 'Stock inválido' }).int().min(0, 'Stock inválido'),
  stockMinimo: z.number({ error: 'Stock mínimo inválido' }).int().min(0, 'Stock mínimo inválido'),
  unidadMedida: z.string().min(1),
  categoria: z.string().min(1, 'Selecciona una categoría'),
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductFormModalProps {
  isOpen: boolean
  product: ProductDetailDto | null
  categories: CategoryDto[]
  isSaving: boolean
  onClose: () => void
  onSubmit: (data: ProductFormData) => Promise<boolean>
}

export function ProductFormModal({
  isOpen,
  product,
  categories,
  isSaving,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const isEditing = Boolean(product)
  const defaultCategory = categories[0]?.nombre ?? ''

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      nombre: '',
      precioVenta: 0,
      precioCosto: 0,
      stock: 0,
      stockMinimo: 5,
      unidadMedida: 'unidad',
      categoria: defaultCategory,
    },
  })

  const watchedNombre = watch('nombre')
  const watchedCategoria = watch('categoria')

  useEffect(() => {
    if (isOpen && product) {
      reset({
        nombre: product.nombre,
        precioVenta: product.precioVenta,
        precioCosto: product.precioCosto,
        stock: product.stock,
        stockMinimo: product.stockMinimo,
        unidadMedida: product.unidadMedida,
        categoria: product.categoria,
      })
    } else if (isOpen) {
      reset({
        nombre: '',
        precioVenta: 0,
        precioCosto: 0,
        stock: 0,
        stockMinimo: 5,
        unidadMedida: 'unidad',
        categoria: defaultCategory,
      })
    }
  }, [isOpen, product, reset, defaultCategory])

  if (!isOpen) return null

  const handleFormSubmit = async (data: ProductFormData) => {
    const success = await onSubmit(data)
    if (success) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Editar producto' : 'Nuevo producto'}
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
          {categories.length === 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              Primero crea al menos una categoría activa en el módulo Categorías.
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Categoría</label>
            <select
              {...register('categoria')}
              disabled={categories.length === 0}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-slate-50"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.nombre}>
                  {category.nombre}
                </option>
              ))}
            </select>
            {errors.categoria?.message && (
              <p className="text-sm text-red-600">{errors.categoria.message}</p>
            )}
          </div>

          <Input
            label="Nombre del producto"
            placeholder="Martillo de uña 16 oz"
            error={errors.nombre?.message}
            {...register('nombre')}
          />

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Código</p>
            <p className="mt-1 font-mono text-sm font-semibold text-primary-700">
              {isEditing
                ? product?.codigo
                : watchedNombre.trim() && watchedCategoria
                  ? `${buildProductCodePrefix(watchedCategoria, watchedNombre)}-XXX`
                  : 'Se generará automáticamente'}
            </p>
            {!isEditing && (
              <p className="mt-1 text-xs text-slate-400">
                El número final se asigna aleatoriamente al guardar (ej: HERR-MART-482).
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Precio costo (S/)"
              type="number"
              step="0.01"
              min={0}
              error={errors.precioCosto?.message}
              {...register('precioCosto', { valueAsNumber: true })}
            />
            <Input
              label="Precio venta (S/)"
              type="number"
              step="0.01"
              min={0}
              error={errors.precioVenta?.message}
              {...register('precioVenta', { valueAsNumber: true })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Stock"
              type="number"
              min={0}
              error={errors.stock?.message}
              {...register('stock', { valueAsNumber: true })}
            />
            <Input
              label="Stock mínimo"
              type="number"
              min={0}
              error={errors.stockMinimo?.message}
              {...register('stockMinimo', { valueAsNumber: true })}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">Unidad</label>
              <select
                {...register('unidadMedida')}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {PRODUCT_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isSaving}
              disabled={categories.length === 0}
            >
              {isEditing ? 'Guardar cambios' : 'Crear producto'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
