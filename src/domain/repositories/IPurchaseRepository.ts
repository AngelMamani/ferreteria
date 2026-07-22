import type { Purchase } from '@domain/entities/Purchase.ts'
import type { PurchaseItem } from '@domain/entities/Purchase.ts'

export interface CreatePurchaseInput {
  items: PurchaseItem[]
  subtotal: number
  total: number
  proveedorId: string
  proveedorNombre: string
  observaciones: string | null
  registradoPorId: string
  registradoPorNombre: string
}

export interface IPurchaseRepository {
  create(input: CreatePurchaseInput): Promise<Purchase>
  getAll(): Promise<Purchase[]>
  getNextPurchaseNumber(proveedorId: string, proveedorNombre: string): Promise<string>
}
