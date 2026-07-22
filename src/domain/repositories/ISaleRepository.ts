import type { Sale } from '@domain/entities/Sale.ts'
import type { SaleItem } from '@domain/entities/Sale.ts'
import type { PaymentMethod } from '@domain/enums/PaymentMethod.ts'

export interface CreateSaleInput {
  items: SaleItem[]
  subtotal: number
  descuento: number
  igv: number
  total: number
  metodoPago: PaymentMethod
  vendedorId: string
  vendedorNombre: string
  clienteId?: string | null
  clienteNombre?: string | null
  clienteDni?: string | null
}

export interface ISaleRepository {
  create(input: CreateSaleInput): Promise<Sale>
  getAll(): Promise<Sale[]>
  getNextSaleNumber(): Promise<string>
}
