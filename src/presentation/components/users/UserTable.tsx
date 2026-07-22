import { Edit2, Mail, Power, PowerOff } from 'lucide-react'
import type { UserDto } from '@application/dto/UserDto.ts'
import { UserRole, UserRoleLabels } from '@domain/enums/UserRole.ts'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'

interface UserTableProps {
  users: UserDto[]
  currentUserId?: string
  isLoading: boolean
  canWrite: boolean
  onEdit: (user: UserDto) => void
  onToggleActive: (user: UserDto) => void
}

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  [UserRole.Admin]: 'bg-purple-100 text-purple-700',
  [UserRole.Cajero]: 'bg-green-100 text-green-700',
  [UserRole.Almacen]: 'bg-blue-100 text-blue-700',
}

export function UserTable({
  users,
  currentUserId,
  isLoading,
  canWrite,
  onEdit,
  onToggleActive,
}: UserTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <LoadingSpinner label="Cargando usuarios..." />
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
        <p className="font-medium text-slate-600">No hay usuarios registrados</p>
        <p className="mt-1 text-sm text-slate-400">
          Crea cuentas para cajeros, almacén y otros roles
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-4 py-3 font-semibold text-slate-600">Usuario</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Correo</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Rol</th>
              <th className="px-4 py-3 font-semibold text-slate-600">Estado</th>
              {canWrite && (
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isCurrentUser = user.id === currentUserId

              return (
                <tr
                  key={user.id}
                  className="border-b border-slate-50 transition-colors hover:bg-slate-50/50"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                        {user.iniciales}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{user.nombre}</p>
                        {isCurrentUser && (
                          <p className="text-xs text-primary-600">Tu cuenta</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail size={13} className="text-slate-400" />
                      {user.email}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_BADGE_CLASSES[user.rol]}`}
                    >
                      {UserRoleLabels[user.rol]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {user.activo ? (
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                        Activo
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                        Inactivo
                      </span>
                    )}
                  </td>
                  {canWrite && (
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(user)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                          aria-label="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleActive(user)}
                          disabled={isCurrentUser && user.activo}
                          className={`rounded-lg p-2 disabled:cursor-not-allowed disabled:opacity-40 ${
                            user.activo
                              ? 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                              : 'text-slate-400 hover:bg-green-50 hover:text-green-600'
                          }`}
                          aria-label={user.activo ? 'Desactivar' : 'Activar'}
                        >
                          {user.activo ? <PowerOff size={16} /> : <Power size={16} />}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
