export const PurchaseStatus = {
  Completada: 'completada',
} as const

export type PurchaseStatus = (typeof PurchaseStatus)[keyof typeof PurchaseStatus]
