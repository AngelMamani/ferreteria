import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  DollarSign,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import { UserRoleLabels } from '@domain/enums/UserRole.ts'
import type { UserRole } from '@domain/enums/UserRole.ts'

const stats = [
  { label: 'Ventas hoy', value: 'S/ 0.00', icon: DollarSign, color: 'text-green-600 bg-green-50' },
  { label: 'Productos', value: '0', icon: Package, color: 'text-blue-600 bg-blue-50' },
  { label: 'Stock bajo', value: '0', icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
  { label: 'Clientes', value: '0', icon: Users, color: 'text-purple-600 bg-purple-50' },
]

const quickLinks = [
  { label: 'Punto de Venta', icon: ShoppingCart, path: '/ventas', permission: 'ventas:read' },
  { label: 'Inventario', icon: Package, path: '/inventario', permission: 'inventario:read' },
  { label: 'Reportes', icon: BarChart3, path: '/reportes', permission: 'reportes:read' },
]

export function DashboardPage() {
  const { user, hasPermission } = useAuth()

  const visibleLinks = quickLinks.filter((link) => hasPermission(link.permission))

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Bienvenido, {user?.nombre.split(' ')[0]}
        </h2>
        <p className="mt-1 text-slate-500">
          Rol: {user ? UserRoleLabels[user.rol as UserRole] : ''} · Panel de control general
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-800">{stat.value}</p>
              </div>
              <div className={`rounded-lg p-2.5 ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-600" />
            <h3 className="font-semibold text-slate-800">Accesos rápidos</h3>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {visibleLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              >
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <LayoutDashboard size={20} className="text-primary-600" />
            <h3 className="font-semibold text-slate-800">Estado del sistema</h3>
          </div>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-between rounded-lg bg-green-50 px-4 py-3">
              <span className="text-green-800">Firebase Auth</span>
              <span className="font-medium text-green-600">Conectado</span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-green-50 px-4 py-3">
              <span className="text-green-800">Firestore</span>
              <span className="font-medium text-green-600">Conectado</span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
              <span className="text-slate-700">Arquitectura</span>
              <span className="font-medium text-slate-600">Clean Architecture</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
