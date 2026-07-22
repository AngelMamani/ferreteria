import type { ReportPeriod } from '@shared/utils/reportPeriod.ts'

export interface ReportSalesSummaryDto {
  cantidad: number
  montoTotal: number
  descuentos: number
  ventasCaseros: number
  efectivo: number
  yape: number
}

export interface ReportPurchasesSummaryDto {
  cantidad: number
  montoTotal: number
  productosIngresados: number
}

export interface ReportInventorySummaryDto {
  totalProductos: number
  activos: number
  stockBajo: number
  sinStock: number
  valorCosto: number
  valorVenta: number
}

export interface ReportTopProductDto {
  productoId: string
  codigo: string
  nombre: string
  cantidadVendida: number
  montoTotal: number
}

export interface ReportRecentSaleDto {
  id: string
  numero: string
  total: number
  metodoPago: string
  vendedorNombre: string
  clienteNombre: string | null
  createdAt: string
}

export interface ReportRecentPurchaseDto {
  id: string
  numero: string
  proveedorNombre: string
  total: number
  cantidadProductos: number
  createdAt: string
}

export interface ReportsDashboardDto {
  period: ReportPeriod
  ventas: ReportSalesSummaryDto
  compras: ReportPurchasesSummaryDto
  inventario: ReportInventorySummaryDto
  clientesActivos: number
  topProductos: ReportTopProductDto[]
  ventasRecientes: ReportRecentSaleDto[]
  comprasRecientes: ReportRecentPurchaseDto[]
}
