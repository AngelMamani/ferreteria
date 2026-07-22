import { SaleItem, calculateSaleTotals } from '@domain/entities/Sale.ts'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import { InsufficientStockError } from '@domain/errors/BusinessErrors.ts'
import { PaymentMethod } from '@domain/enums/PaymentMethod.ts'
import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type { IClientRepository } from '@domain/repositories/IClientRepository.ts'
import type { ISaleRepository } from '@domain/repositories/ISaleRepository.ts'
import type { CreateSaleRequestDto, SaleDto } from '@application/dto/PosDto.ts'
import { mapSaleToDto } from '@application/mappers/PosMapper.ts'

const VALID_PAYMENT_METHODS = new Set<string>(Object.values(PaymentMethod))

export class CreateSaleUseCase {
  private readonly productRepository: IProductRepository
  private readonly clientRepository: IClientRepository
  private readonly saleRepository: ISaleRepository

  constructor(
    productRepository: IProductRepository,
    clientRepository: IClientRepository,
    saleRepository: ISaleRepository,
  ) {
    this.productRepository = productRepository
    this.clientRepository = clientRepository
    this.saleRepository = saleRepository
  }

  async execute(request: CreateSaleRequestDto): Promise<SaleDto> {
    if (!request.items.length) {
      throw new BusinessRuleError('El carrito está vacío')
    }

    if (request.descuento < 0) {
      throw new BusinessRuleError('El descuento no puede ser negativo')
    }

    if (!VALID_PAYMENT_METHODS.has(request.metodoPago)) {
      throw new BusinessRuleError('Método de pago no válido')
    }

    const saleItems: SaleItem[] = []

    for (const cartItem of request.items) {
      const product = await this.productRepository.getById(cartItem.productoId)

      if (!product || !product.activo) {
        throw new BusinessRuleError(`Producto "${cartItem.nombre}" no disponible`)
      }

      if (cartItem.cantidad > product.stock) {
        throw new InsufficientStockError(product.nombre, product.stock)
      }

      saleItems.push(
        SaleItem.create(
          product.id,
          product.codigo,
          product.nombre,
          cartItem.cantidad,
          product.precioVenta,
        ),
      )
    }

    const { subtotal, total } = calculateSaleTotals(saleItems, request.descuento)

    if (request.descuento > subtotal) {
      throw new BusinessRuleError('El descuento no puede ser mayor al subtotal')
    }

    let clienteId: string | null = null
    let clienteNombre: string | null = null
    let clienteDni: string | null = null

    if (request.clienteId) {
      const client = await this.clientRepository.getById(request.clienteId)

      if (!client || !client.activo) {
        throw new BusinessRuleError('Cliente casero no válido')
      }

      clienteId = client.id
      clienteNombre = client.nombreCompleto
      clienteDni = client.dni
    }

    const sale = await this.saleRepository.create({
      items: saleItems,
      subtotal,
      descuento: request.descuento,
      igv: 0,
      total,
      metodoPago: request.metodoPago as import('@domain/enums/PaymentMethod.ts').PaymentMethod,
      vendedorId: request.vendedorId,
      vendedorNombre: request.vendedorNombre,
      clienteId,
      clienteNombre,
      clienteDni,
    })

    return mapSaleToDto(sale)
  }
}
