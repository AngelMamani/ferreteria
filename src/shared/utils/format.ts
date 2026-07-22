import { POS_CONFIG } from '@shared/constants/pos.constants.ts'

let currencySymbol: string = POS_CONFIG.CURRENCY_SYMBOL

export function setCurrencySymbol(symbol: string): void {
  currencySymbol = symbol.trim() || POS_CONFIG.CURRENCY_SYMBOL
}

export function getCurrencySymbol(): string {
  return currencySymbol
}

export function formatCurrency(amount: number): string {
  return `${currencySymbol} ${amount.toFixed(2)}`
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}
