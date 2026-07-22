export const POS_CONFIG = {
  CURRENCY_SYMBOL: 'S/',
  MAX_CART_ITEMS: 50,
  MAX_QUANTITY_PER_ITEM: 999,
} as const

export const PAYMENT_METHODS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'yape', label: 'Yape' },
] as const
