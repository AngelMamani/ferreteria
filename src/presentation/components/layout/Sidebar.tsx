import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Wallet,
  Package,
  Tags,
  Truck,
  Building2,
  Users,
  BarChart3,
  UserCog,
  Settings,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { NAVIGATION_GROUPS } from '@presentation/config/navigation.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import { BRAND } from '@shared/constants/brand.constants.ts'
import type { NavigationItem } from '@shared/types/navigation.types.ts'

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Wallet,
  Package,
  Tags,
  Truck,
  Building2,
  Users,
  BarChart3,
  UserCog,
  Settings,
}

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
}

function NavItem({ item, collapsed }: { item: NavigationItem; collapsed: boolean }) {
  const Icon = ICON_MAP[item.icon] ?? LayoutDashboard

  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-primary-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-sidebar-hover hover:text-white'
        } ${collapsed ? 'justify-center' : ''}`
      }
      title={collapsed ? item.label : undefined}
    >
      <Icon size={20} className="shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{item.label}</span>
          {item.badge && (
            <span className="rounded bg-primary-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-300">
              {item.badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const { hasPermission } = useAuth()

  const visibleGroups = NAVIGATION_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasPermission(item.permission)),
  })).filter((group) => group.items.length > 0)

  return (
    <aside
      className={`flex h-full flex-col bg-sidebar text-white transition-all duration-300 ${
        isCollapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      <div
        className={`flex h-16 items-center border-b border-slate-700/50 px-4 ${
          isCollapsed ? 'justify-center' : 'gap-3'
        }`}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-[10px] font-black tracking-tight">
          EF
        </div>
        {!isCollapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{BRAND.NAME}</p>
            <p className="truncate text-xs text-slate-400">Panel Admin</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {visibleGroups.map((group) => (
          <div key={group.id} className="mb-5">
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {group.label}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.id}>
                  <NavItem item={item} collapsed={isCollapsed} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-700/50 p-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-slate-400 transition-colors hover:bg-sidebar-hover hover:text-white"
          aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!isCollapsed && <span className="text-xs">Colapsar</span>}
        </button>
      </div>
    </aside>
  )
}
