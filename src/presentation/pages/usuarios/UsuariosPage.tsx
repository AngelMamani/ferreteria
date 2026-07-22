import { useState } from 'react'
import { AlertCircle, CheckCircle2, Plus, RefreshCw, UserCog } from 'lucide-react'
import { UserStats } from '@presentation/components/users/UserStats.tsx'
import { UserTable } from '@presentation/components/users/UserTable.tsx'
import { UserFormModal } from '@presentation/components/users/UserFormModal.tsx'
import { useUsers } from '@presentation/hooks/useUsers.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import type { UserDto } from '@application/dto/UserDto.ts'
import { Button } from '@presentation/components/ui/Button.tsx'

export function UsuariosPage() {
  const { user, hasPermission } = useAuth()
  const canWrite = hasPermission('usuarios:write')

  const {
    users,
    summary,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadUsers,
    createUser,
    updateUser,
    toggleActive,
  } = useUsers()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserDto | null>(null)

  const handleOpenCreate = () => {
    setEditingUser(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (selectedUser: UserDto) => {
    setEditingUser(selectedUser)
    setIsModalOpen(true)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <UserCog size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Usuarios</h2>
            <p className="text-sm text-slate-500">
              Administra cuentas, roles y acceso al sistema
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadUsers}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} />
            Actualizar
          </button>
          {canWrite && (
            <Button onClick={handleOpenCreate}>
              <Plus size={16} />
              Nuevo usuario
            </Button>
          )}
        </div>
      </div>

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

      <UserStats summary={summary} />

      <UserTable
        users={users}
        currentUserId={user?.id}
        isLoading={isLoading}
        canWrite={canWrite}
        onEdit={handleOpenEdit}
        onToggleActive={toggleActive}
      />

      <UserFormModal
        isOpen={isModalOpen}
        user={editingUser}
        isSaving={isSaving}
        isCurrentUser={editingUser?.id === user?.id}
        onClose={() => setIsModalOpen(false)}
        onCreate={createUser}
        onUpdate={(data) => (editingUser ? updateUser(editingUser.id, data) : Promise.resolve(false))}
      />
    </div>
  )
}
