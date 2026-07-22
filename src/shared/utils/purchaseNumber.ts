import { normalizeCodeSegment } from '@shared/utils/productCode.ts'

export function buildPurchaseNumberPrefix(proveedorNombre: string): string {
  const words = proveedorNombre.trim().split(/\s+/).filter((word) => word.length > 1)
  const nameSource = words[0] ?? proveedorNombre
  return normalizeCodeSegment(nameSource, 4)
}

export function buildPurchaseNumber(proveedorNombre: string, sequence: number): string {
  const prefix = buildPurchaseNumberPrefix(proveedorNombre)
  return `${prefix}-${String(sequence).padStart(6, '0')}`
}

export function parsePurchaseNumberSequence(numero: string, prefix: string): number | null {
  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = numero.match(new RegExp(`^${escapedPrefix}-(\\d+)$`))

  if (!match) return null

  return Number.parseInt(match[1]!, 10)
}
