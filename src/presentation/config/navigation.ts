import { ROUTES } from '@shared/constants/security.constants.ts'
import type { NavigationGroup } from '@shared/types/navigation.types.ts'

export const NAVIGATION_GROUPS: NavigationGroup[] = [
  {
    id: 'principal',
    label: 'Principal',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: 'LayoutDashboard',
        permission: 'dashboard:read',
      },
    ],
  },
  {
    id: 'operaciones',
    label: 'Operaciones',
    items: [
      {
        id: 'ventas',
        label: 'Punto de Venta',
        path: ROUTES.VENTAS,
        icon: 'ShoppingCart',
        permission: 'ventas:read',
        badge: 'POS',
      },
      {
        id: 'registro-ventas',
        label: 'Registro de Ventas',
        path: ROUTES.REGISTRO_VENTAS,
        icon: 'Receipt',
        permission: 'ventas:read',
      },
    ],
  },
  {
    id: 'inventario',
    label: 'Inventario',
    items: [
      {
        id: 'categorias',
        label: 'Categorías',
        path: ROUTES.CATEGORIAS,
        icon: 'Tags',
        permission: 'inventario:read',
      },
      {
        id: 'inventario',
        label: 'Productos',
        path: ROUTES.INVENTARIO,
        icon: 'Package',
        permission: 'inventario:read',
      },
      {
        id: 'compras',
        label: 'Compras',
        path: ROUTES.COMPRAS,
        icon: 'Truck',
        permission: 'compras:read',
      },
      {
        id: 'proveedores',
        label: 'Proveedores',
        path: ROUTES.PROVEEDORES,
        icon: 'Building2',
        permission: 'proveedores:read',
      },
    ],
  },
  {
    id: 'clientes',
    label: 'Clientes',
    items: [
      {
        id: 'clientes',
        label: 'Clientes',
        path: ROUTES.CLIENTES,
        icon: 'Users',
        permission: 'clientes:read',
      },
    ],
  },
  {
    id: 'administracion',
    label: 'Administración',
    items: [
      {
        id: 'reportes',
        label: 'Reportes',
        path: ROUTES.REPORTES,
        icon: 'BarChart3',
        permission: 'reportes:read',
      },
      {
        id: 'usuarios',
        label: 'Usuarios',
        path: ROUTES.USUARIOS,
        icon: 'UserCog',
        permission: 'usuarios:read',
      },
      {
        id: 'configuracion',
        label: 'Configuración',
        path: ROUTES.CONFIGURACION,
        icon: 'Settings',
        permission: 'configuracion:read',
      },
    ],
  },
]
