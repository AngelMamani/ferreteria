export const PaymentMethod = {
  Efectivo: 'efectivo',
  Yape: 'yape',
} as const

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod]

export const PaymentMethodLabels: Record<PaymentMethod, string> = {
  [PaymentMethod.Efectivo]: 'Efectivo',
  [PaymentMethod.Yape]: 'Yape',
}

export function getPaymentMethodLabel(metodo: string): string {
  if (metodo in PaymentMethodLabels) {
    return PaymentMethodLabels[metodo as PaymentMethod]
  }
  return metodo
}
