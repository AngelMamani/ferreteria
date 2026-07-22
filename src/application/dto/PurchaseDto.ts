export interface PurchaseItemDto {
  productoId: string
  codigo: string
  nombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface PurchaseDto {
  id: string
  numero: string
  items: PurchaseItemDto[]
  subtotal: number
  total: number
  proveedorId: string
  proveedorNombre: string
  observaciones: string | null
  registradoPorNombre: string
  cantidadProductos: number
  createdAt: string
}

export interface PurchaseCartItemDto {
  productoId: string
  codigo: string
  nombre: string
  cantidad: number
  precioCosto: number
}

export interface CreatePurchaseRequestDto {
  proveedorId: string
  items: PurchaseCartItemDto[]
  observaciones?: string
  registradoPorId: string
  registradoPorNombre: string
}

export interface PurchaseSummaryDto {
  totalCompras: number
  montoTotal: number
  productosIngresados: number
}
