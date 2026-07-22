import type { Purchase } from '@domain/entities/Purchase.ts'
import type { PurchaseDto } from '@application/dto/PurchaseDto.ts'

export function mapPurchaseToDto(purchase: Purchase): PurchaseDto {
  return {
    id: purchase.id,
    numero: purchase.numero,
    items: purchase.items.map((item) => item.toPlainObject()),
    subtotal: purchase.subtotal,
    total: purchase.total,
    proveedorId: purchase.proveedorId,
    proveedorNombre: purchase.proveedorNombre,
    observaciones: purchase.observaciones,
    registradoPorNombre: purchase.registradoPorNombre,
    cantidadProductos: purchase.items.reduce((sum, item) => sum + item.cantidad, 0),
    createdAt: purchase.createdAt.toISOString(),
  }
}
