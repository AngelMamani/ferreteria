import type { PurchaseStatus } from '@domain/enums/PurchaseStatus.ts'

export interface PurchaseItemProps {
  productoId: string
  codigo: string
  nombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export class PurchaseItem {
  readonly productoId: string
  readonly codigo: string
  readonly nombre: string
  readonly cantidad: number
  readonly precioUnitario: number
  readonly subtotal: number

  private constructor(props: PurchaseItemProps) {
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
  ): PurchaseItem {
    return new PurchaseItem({
      productoId,
      codigo,
      nombre,
      cantidad,
      precioUnitario,
      subtotal: roundMoney(cantidad * precioUnitario),
    })
  }

  static reconstitute(props: PurchaseItemProps): PurchaseItem {
    return new PurchaseItem(props)
  }

  toPlainObject(): PurchaseItemProps {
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

export interface PurchaseProps {
  id: string
  numero: string
  items: PurchaseItem[]
  subtotal: number
  total: number
  proveedorId: string
  proveedorNombre: string
  observaciones: string | null
  estado: PurchaseStatus
  registradoPorId: string
  registradoPorNombre: string
  createdAt: Date
}

export class Purchase {
  readonly id: string
  readonly numero: string
  readonly items: PurchaseItem[]
  readonly subtotal: number
  readonly total: number
  readonly proveedorId: string
  readonly proveedorNombre: string
  readonly observaciones: string | null
  readonly estado: PurchaseStatus
  readonly registradoPorId: string
  readonly registradoPorNombre: string
  readonly createdAt: Date

  private constructor(props: PurchaseProps) {
    this.id = props.id
    this.numero = props.numero
    this.items = props.items
    this.subtotal = props.subtotal
    this.total = props.total
    this.proveedorId = props.proveedorId
    this.proveedorNombre = props.proveedorNombre
    this.observaciones = props.observaciones
    this.estado = props.estado
    this.registradoPorId = props.registradoPorId
    this.registradoPorNombre = props.registradoPorNombre
    this.createdAt = props.createdAt
  }

  static reconstitute(props: PurchaseProps): Purchase {
    return new Purchase(props)
  }
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

export function calculatePurchaseTotals(items: PurchaseItem[]): { subtotal: number; total: number } {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0))
  return { subtotal, total: subtotal }
}
