import { UserRole } from '@domain/enums/UserRole.ts'

export const DEMO_CREDENTIALS = {
  admin: {
    email: 'amamanim@unamad.edu.pe',
    password: 'Admin@Ferreteria2026!',
  },
  cajero: {
    email: '72308533@continental.edu.pe',
    password: 'Cajero@Ferreteria2026!',
  },
  almacen: {
    email: 'anjell.15032003@gmail.com',
    password: 'Almacen@Ferreteria2026!',
  },
} as const

export interface SeedUserProfile {
  uid: string
  nombre: string
  email: string
  rol: typeof UserRole.Admin | typeof UserRole.Cajero | typeof UserRole.Almacen
  activo: boolean
}

export const SEED_USER_PROFILES: Omit<SeedUserProfile, 'uid'>[] = [
  {
    nombre: 'Administrador Principal',
    email: DEMO_CREDENTIALS.admin.email,
    rol: UserRole.Admin,
    activo: true,
  },
  {
    nombre: 'Operador de Caja',
    email: DEMO_CREDENTIALS.cajero.email,
    rol: UserRole.Cajero,
    activo: true,
  },
  {
    nombre: 'Anjell Gestor de Almacén',
    email: DEMO_CREDENTIALS.almacen.email,
    rol: UserRole.Almacen,
    activo: true,
  },
]

export const USER_ROLE_LABELS = {
  [DEMO_CREDENTIALS.admin.email]: 'Administrador',
  [DEMO_CREDENTIALS.cajero.email]: 'Cajero',
  [DEMO_CREDENTIALS.almacen.email]: 'Almacén',
} as const
