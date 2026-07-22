import { UserRole } from '@domain/enums/UserRole.ts'
import type { UserRole as UserRoleType } from '@domain/enums/UserRole.ts'

const ROLE_PERMISSIONS: Record<UserRoleType, readonly string[]> = {
  [UserRole.Admin]: ['*'],
  [UserRole.Cajero]: [
    'dashboard:read',
    'ventas:*',
    'clientes:read',
    'clientes:write',
  ],
  [UserRole.Almacen]: [
    'dashboard:read',
    'inventario:*',
    'compras:*',
    'proveedores:*',
  ],
}

export class AuthorizationService {
  hasPermission(role: UserRoleType, permission: string): boolean {
    const permissions = ROLE_PERMISSIONS[role]

    if (permissions.includes('*')) {
      return true
    }

    return permissions.some((allowed) => {
      if (allowed === permission) return true
      if (allowed.endsWith(':*')) {
        const prefix = allowed.slice(0, -1)
        return permission.startsWith(prefix)
      }
      return false
    })
  }

  hasAnyPermission(role: UserRoleType, permissions: string[]): boolean {
    return permissions.some((permission) => this.hasPermission(role, permission))
  }
}
