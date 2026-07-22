import { PaymentMethod } from '@domain/enums/PaymentMethod.ts'
import { roundMoney } from '@domain/entities/Sale.ts'
import type { IClientRepository } from '@domain/repositories/IClientRepository.ts'
import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository.ts'
import type { ISaleRepository } from '@domain/repositories/ISaleRepository.ts'
import type { ReportsDashboardDto } from '@application/dto/ReportDto.ts'
import { isDateInReportPeriod, type ReportPeriod } from '@shared/utils/reportPeriod.ts'

export class GetReportsDashboardUseCase {
  private readonly saleRepository: ISaleRepository
  private readonly purchaseRepository: IPurchaseRepository
  private readonly productRepository: IProductRepository
  private readonly clientRepository: IClientRepository

  constructor(
    saleRepository: ISaleRepository,
    purchaseRepository: IPurchaseRepository,
    productRepository: IProductRepository,
    clientRepository: IClientRepository,
  ) {
    this.saleRepository = saleRepository
    this.purchaseRepository = purchaseRepository
    this.productRepository = productRepository
    this.clientRepository = clientRepository
  }

  async execute(period: ReportPeriod = 'actual'): Promise<ReportsDashboardDto> {
    const [sales, purchases, products, clients] = await Promise.all([
      this.saleRepository.getAll(),
      this.purchaseRepository.getAll(),
      this.productRepository.getAll(),
      this.clientRepository.getAllActive(),
    ])

    const filteredSales = sales.filter((sale) => isDateInReportPeriod(sale.createdAt, period))
    const filteredPurchases = purchases.filter((purchase) =>
      isDateInReportPeriod(purchase.createdAt, period),
    )

    const ventas = {
      cantidad: filteredSales.length,
      montoTotal: roundMoney(filteredSales.reduce((sum, sale) => sum + sale.total, 0)),
      descuentos: roundMoney(filteredSales.reduce((sum, sale) => sum + sale.descuento, 0)),
      ventasCaseros: filteredSales.filter((sale) => sale.clienteId).length,
      efectivo: roundMoney(
        filteredSales
          .filter((sale) => sale.metodoPago === PaymentMethod.Efectivo)
          .reduce((sum, sale) => sum + sale.total, 0),
      ),
      yape: roundMoney(
        filteredSales
          .filter((sale) => sale.metodoPago === PaymentMethod.Yape)
          .reduce((sum, sale) => sum + sale.total, 0),
      ),
    }

    const compras = {
      cantidad: filteredPurchases.length,
      montoTotal: roundMoney(filteredPurchases.reduce((sum, purchase) => sum + purchase.total, 0)),
      productosIngresados: filteredPurchases.reduce(
        (sum, purchase) =>
          sum + purchase.items.reduce((itemSum, item) => itemSum + item.cantidad, 0),
        0,
      ),
    }

    const activeProducts = products.filter((product) => product.activo)

    const inventario = {
      totalProductos: products.length,
      activos: activeProducts.length,
      stockBajo: activeProducts.filter((product) => product.stockBajo).length,
      sinStock: activeProducts.filter((product) => product.sinStock).length,
      valorCosto: roundMoney(
        activeProducts.reduce((sum, product) => sum + product.stock * product.precioCosto, 0),
      ),
      valorVenta: roundMoney(
        activeProducts.reduce((sum, product) => sum + product.stock * product.precioVenta, 0),
      ),
    }

    const productSalesMap = new Map<
      string,
      { codigo: string; nombre: string; cantidadVendida: number; montoTotal: number }
    >()

    for (const sale of filteredSales) {
      for (const item of sale.items) {
        const current = productSalesMap.get(item.productoId) ?? {
          codigo: item.codigo,
          nombre: item.nombre,
          cantidadVendida: 0,
          montoTotal: 0,
        }

        productSalesMap.set(item.productoId, {
          codigo: item.codigo,
          nombre: item.nombre,
          cantidadVendida: current.cantidadVendida + item.cantidad,
          montoTotal: roundMoney(current.montoTotal + item.subtotal),
        })
      }
    }

    const topProductos = [...productSalesMap.entries()]
      .map(([productoId, data]) => ({
        productoId,
        codigo: data.codigo,
        nombre: data.nombre,
        cantidadVendida: data.cantidadVendida,
        montoTotal: data.montoTotal,
      }))
      .sort((a, b) => b.cantidadVendida - a.cantidadVendida)
      .slice(0, 5)

    return {
      period,
      ventas,
      compras,
      inventario,
      clientesActivos: clients.length,
      topProductos,
      ventasRecientes: filteredSales.slice(0, 8).map((sale) => ({
        id: sale.id,
        numero: sale.numero,
        total: sale.total,
        metodoPago: sale.metodoPago,
        vendedorNombre: sale.vendedorNombre,
        clienteNombre: sale.clienteNombre,
        createdAt: sale.createdAt.toISOString(),
      })),
      comprasRecientes: filteredPurchases.slice(0, 8).map((purchase) => ({
        id: purchase.id,
        numero: purchase.numero,
        proveedorNombre: purchase.proveedorNombre,
        total: purchase.total,
        cantidadProductos: purchase.items.reduce((sum, item) => sum + item.cantidad, 0),
        createdAt: purchase.createdAt.toISOString(),
      })),
    }
  }
}
