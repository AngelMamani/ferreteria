import { LogOut, Bell, Menu } from 'lucide-react'
import { UserRoleLabels } from '@domain/enums/UserRole.ts'
import type { UserRole } from '@domain/enums/UserRole.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import { Button } from '@presentation/components/ui/Button.tsx'
import { BRAND } from '@shared/constants/brand.constants.ts'

interface HeaderProps {
  onMenuToggle: () => void
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-slate-800">{BRAND.NAME}</h1>
          <p className="hidden text-xs text-slate-500 sm:block">{BRAND.TAGLINE}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Notificaciones"
        >
          <Bell size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary-500" />
        </button>

        {user && (
          <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-800">{user.nombre}</p>
              <p className="text-xs text-slate-500">
                {UserRoleLabels[user.rol as UserRole]}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
              {user.iniciales}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              className="hidden sm:inline-flex"
            >
              <LogOut size={16} />
              Salir
            </Button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:hidden"
              aria-label="Cerrar sesión"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
