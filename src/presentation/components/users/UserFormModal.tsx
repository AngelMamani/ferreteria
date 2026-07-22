import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import type { UserDto } from '@application/dto/UserDto.ts'
import { UserRole, UserRoleLabels } from '@domain/enums/UserRole.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { Input } from '@presentation/components/ui/Input.tsx'

const createUserSchema = z.object({
  nombre: z.string().min(1, 'Nombre obligatorio').max(120, 'Máximo 120 caracteres'),
  email: z.string().email('Correo no válido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  rol: z.enum([
    UserRole.Admin,
    UserRole.Cajero,
    UserRole.Almacen,
  ]),
})

const updateUserSchema = z.object({
  nombre: z.string().min(1, 'Nombre obligatorio').max(120, 'Máximo 120 caracteres'),
  rol: z.enum([
    UserRole.Admin,
    UserRole.Cajero,
    UserRole.Almacen,
  ]),
  activo: z.boolean(),
})

type CreateUserFormData = z.infer<typeof createUserSchema>
type UpdateUserFormData = z.infer<typeof updateUserSchema>

interface UserFormModalProps {
  isOpen: boolean
  user: UserDto | null
  isSaving: boolean
  isCurrentUser: boolean
  onClose: () => void
  onCreate: (data: CreateUserFormData) => Promise<boolean>
  onUpdate: (data: UpdateUserFormData) => Promise<boolean>
}

const ROLE_OPTIONS = Object.values(UserRole)

export function UserFormModal({
  isOpen,
  user,
  isSaving,
  isCurrentUser,
  onClose,
  onCreate,
  onUpdate,
}: UserFormModalProps) {
  const isEditing = Boolean(user)

  const createForm = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      nombre: '',
      email: '',
      password: '',
      rol: UserRole.Cajero,
    },
  })

  const updateForm = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      nombre: '',
      rol: UserRole.Cajero,
      activo: true,
    },
  })

  useEffect(() => {
    if (!isOpen) return

    if (user) {
      updateForm.reset({
        nombre: user.nombre,
        rol: user.rol,
        activo: user.activo,
      })
    } else {
      createForm.reset({
        nombre: '',
        email: '',
        password: '',
        rol: UserRole.Cajero,
      })
    }
  }, [isOpen, user, createForm, updateForm])

  if (!isOpen) return null

  const handleCreateSubmit = async (data: CreateUserFormData) => {
    const success = await onCreate(data)
    if (success) onClose()
  }

  const handleUpdateSubmit = async (data: UpdateUserFormData) => {
    const success = await onUpdate(data)
    if (success) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Editar usuario' : 'Nuevo usuario'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        {isEditing && user ? (
          <form onSubmit={updateForm.handleSubmit(handleUpdateSubmit)} className="space-y-4 p-6">
            <Input
              label="Nombre completo"
              placeholder="Ej: Operador de Caja"
              error={updateForm.formState.errors.nombre?.message}
              {...updateForm.register('nombre')}
            />

            <div>
              <label htmlFor="user-email-readonly" className="mb-1.5 block text-sm font-medium text-slate-700">
                Correo
              </label>
              <input
                id="user-email-readonly"
                value={user.email}
                disabled
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="user-rol-edit" className="mb-1.5 block text-sm font-medium text-slate-700">
                Rol
              </label>
              <select
                id="user-rol-edit"
                disabled={isCurrentUser}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 disabled:bg-slate-50"
                {...updateForm.register('rol')}
              >
                {ROLE_OPTIONS.map((rol) => (
                  <option key={rol} value={rol}>
                    {UserRoleLabels[rol]}
                  </option>
                ))}
              </select>
              {isCurrentUser && (
                <p className="mt-1 text-xs text-slate-400">
                  No puedes cambiar tu propio rol de administrador
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                disabled={isCurrentUser}
                className="rounded border-slate-300"
                {...updateForm.register('activo')}
              />
              Usuario activo
            </label>

            <div className="flex gap-3 border-t border-slate-100 pt-4">
              <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1" isLoading={isSaving}>
                Guardar cambios
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4 p-6">
            <Input
              label="Nombre completo"
              placeholder="Ej: Operador de Caja"
              error={createForm.formState.errors.nombre?.message}
              {...createForm.register('nombre')}
            />

            <Input
              label="Correo electrónico"
              type="email"
              placeholder="usuario@correo.com"
              error={createForm.formState.errors.email?.message}
              {...createForm.register('email')}
            />

            <Input
              label="Contraseña temporal"
              type="password"
              placeholder="Mínimo 8 caracteres"
              error={createForm.formState.errors.password?.message}
              {...createForm.register('password')}
            />

            <div>
              <label htmlFor="user-rol-create" className="mb-1.5 block text-sm font-medium text-slate-700">
                Rol
              </label>
              <select
                id="user-rol-create"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800"
                {...createForm.register('rol')}
              >
                {ROLE_OPTIONS.map((rol) => (
                  <option key={rol} value={rol}>
                    {UserRoleLabels[rol]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 border-t border-slate-100 pt-4">
              <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1" isLoading={isSaving}>
                Crear usuario
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
