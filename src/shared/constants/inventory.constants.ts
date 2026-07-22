export const PRODUCT_UNITS = [
  'unidad',
  'kg',
  'metro',
  'galón',
  'caja',
  'litro',
] as const

export type ProductUnit = (typeof PRODUCT_UNITS)[number]

export const STOCK_STATUS = {
  ALL: 'all',
  LOW: 'low',
  OUT: 'out',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const

export type StockStatusFilter = (typeof STOCK_STATUS)[keyof typeof STOCK_STATUS]
