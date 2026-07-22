export interface ProductDto {
  id: string
  codigo: string
  nombre: string
  precioVenta: number
  stock: number
  unidadMedida: string
  activo: boolean
  tieneStock: boolean
  stockBajo: boolean
}

export interface ProductDetailDto extends ProductDto {
  precioCosto: number
  stockMinimo: number
  categoria: string
  sinStock: boolean
  margen: number
}

export interface CreateProductRequestDto {
  nombre: string
  precioVenta: number
  precioCosto: number
  stock: number
  stockMinimo: number
  unidadMedida: string
  categoria: string
}

export interface UpdateProductRequestDto {
  nombre: string
  precioVenta: number
  precioCosto: number
  stock: number
  stockMinimo: number
  unidadMedida: string
  categoria: string
  activo: boolean
}

export interface InventoryStatsDto {
  total: number
  activos: number
  stockBajo: number
  sinStock: number
}

export interface CartItemDto {
  productoId: string
  codigo: string
  nombre: string
  precioUnitario: number
  cantidad: number
  subtotal: number
  stockDisponible: number
}

export interface SaleItemDto {
  productoId: string
  codigo: string
  nombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface SelectedClientDto {
  id: string
  nombreCompleto: string
  dni: string
}

export interface CreateSaleRequestDto {
  items: CartItemDto[]
  descuento: number
  metodoPago: string
  vendedorId: string
  vendedorNombre: string
  clienteId?: string
}

export interface SaleDto {
  id: string
  numero: string
  items: SaleItemDto[]
  subtotal: number
  descuento: number
  igv: number
  total: number
  metodoPago: string
  vendedorNombre: string
  clienteId: string | null
  clienteNombre: string | null
  clienteDni: string | null
  createdAt: string
}

export interface CartSummaryDto {
  items: CartItemDto[]
  subtotal: number
  descuento: number
  total: number
  cantidadItems: number
}
