export const SaleStatus = {
  Completada: 'completada',
  Anulada: 'anulada',
} as const

export type SaleStatus = (typeof SaleStatus)[keyof typeof SaleStatus]
