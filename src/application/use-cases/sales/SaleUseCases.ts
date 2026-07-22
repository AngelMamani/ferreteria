import { PaymentMethod } from '@domain/enums/PaymentMethod.ts'
import { roundMoney } from '@domain/entities/Sale.ts'
import type { ISaleRepository } from '@domain/repositories/ISaleRepository.ts'
import type { SaleSummaryDto } from '@application/dto/SaleListDto.ts'
import type { SaleDto } from '@application/dto/PosDto.ts'
import { mapSaleToDto } from '@application/mappers/PosMapper.ts'

export class ListSalesUseCase {
  private readonly saleRepository: ISaleRepository

  constructor(saleRepository: ISaleRepository) {
    this.saleRepository = saleRepository
  }

  async execute(): Promise<{ sales: SaleDto[]; summary: SaleSummaryDto }> {
    const sales = await this.saleRepository.getAll()
    const saleDtos = sales.map(mapSaleToDto)

    return {
      sales: saleDtos,
      summary: {
        totalVentas: saleDtos.length,
        montoTotal: roundMoney(saleDtos.reduce((sum, sale) => sum + sale.total, 0)),
        descuentos: roundMoney(saleDtos.reduce((sum, sale) => sum + sale.descuento, 0)),
        ventasCaseros: saleDtos.filter((sale) => sale.clienteId).length,
        efectivo: roundMoney(
          saleDtos
            .filter((sale) => sale.metodoPago === PaymentMethod.Efectivo)
            .reduce((sum, sale) => sum + sale.total, 0),
        ),
        yape: roundMoney(
          saleDtos
            .filter((sale) => sale.metodoPago === PaymentMethod.Yape)
            .reduce((sum, sale) => sum + sale.total, 0),
        ),
        productosVendidos: saleDtos.reduce(
          (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.cantidad, 0),
          0,
        ),
      },
    }
  }
}
