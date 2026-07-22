import type { PaymentMethod } from '@domain/enums/PaymentMethod.ts'
import type { SaleStatus } from '@domain/enums/SaleStatus.ts'

export interface SaleItemProps {
  productoId: string
  codigo: string
  nombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export class SaleItem {
  readonly productoId: string
  readonly codigo: string
  readonly nombre: string
  readonly cantidad: number
  readonly precioUnitario: number
  readonly subtotal: number

  private constructor(props: SaleItemProps) {
    this.productoId = props.productoId
    this.codigo = props.codigo
    this.nombre = props.nombre
    this.cantidad = props.cantidad
    this.precioUnitario = props.precioUnitario
    this.subtotal = props.subtotal
  }

  static create(
    productoId: string,
    codigo: string,
    nombre: string,
    cantidad: number,
    precioUnitario: number,
  ): SaleItem {
    return new SaleItem({
      productoId,
      codigo,
      nombre,
      cantidad,
      precioUnitario,
      subtotal: roundMoney(cantidad * precioUnitario),
    })
  }

  static reconstitute(props: SaleItemProps): SaleItem {
    return new SaleItem(props)
  }

  toPlainObject(): SaleItemProps {
    return {
      productoId: this.productoId,
      codigo: this.codigo,
      nombre: this.nombre,
      cantidad: this.cantidad,
      precioUnitario: this.precioUnitario,
      subtotal: this.subtotal,
    }
  }
}

export interface SaleProps {
  id: string
  numero: string
  items: SaleItem[]
  subtotal: number
  descuento: number
  igv: number
  total: number
  metodoPago: PaymentMethod
  estado: SaleStatus
  vendedorId: string
  vendedorNombre: string
  clienteId: string | null
  clienteNombre: string | null
  clienteDni: string | null
  createdAt: Date
}

export class Sale {
  readonly id: string
  readonly numero: string
  readonly items: SaleItem[]
  readonly subtotal: number
  readonly descuento: number
  readonly igv: number
  readonly total: number
  readonly metodoPago: PaymentMethod
  readonly estado: SaleStatus
  readonly vendedorId: string
  readonly vendedorNombre: string
  readonly clienteId: string | null
  readonly clienteNombre: string | null
  readonly clienteDni: string | null
  readonly createdAt: Date

  private constructor(props: SaleProps) {
    this.id = props.id
    this.numero = props.numero
    this.items = props.items
    this.subtotal = props.subtotal
    this.descuento = props.descuento
    this.igv = props.igv
    this.total = props.total
    this.metodoPago = props.metodoPago
    this.estado = props.estado
    this.vendedorId = props.vendedorId
    this.vendedorNombre = props.vendedorNombre
    this.clienteId = props.clienteId
    this.clienteNombre = props.clienteNombre
    this.clienteDni = props.clienteDni
    this.createdAt = props.createdAt
  }

  static reconstitute(props: SaleProps): Sale {
    return new Sale(props)
  }
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

export function calculateSaleTotals(
  items: SaleItem[],
  descuento: number,
): { subtotal: number; total: number } {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0))
  const total = roundMoney(Math.max(0, subtotal - descuento))

  return { subtotal, total }
}
