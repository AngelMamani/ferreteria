import type { UserRole } from '@domain/enums/UserRole.ts'

export interface NavigationItem {
  id: string
  label: string
  path: string
  icon: string
  permission: string
  roles?: UserRole[]
  badge?: string
}

export interface NavigationGroup {
  id: string
  label: string
  items: NavigationItem[]
}
