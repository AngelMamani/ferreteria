export const UserRole = {
  Admin: 'admin',
  Cajero: 'cajero',
  Almacen: 'almacen',
} as const

export type UserRole = (typeof UserRole)[keyof typeof UserRole]

export const UserRoleLabels: Record<UserRole, string> = {
  [UserRole.Admin]: 'Administrador',
  [UserRole.Cajero]: 'Cajero',
  [UserRole.Almacen]: 'Almacén',
}
