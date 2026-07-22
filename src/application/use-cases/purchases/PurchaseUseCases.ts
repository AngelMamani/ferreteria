import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import { PurchaseItem, calculatePurchaseTotals } from '@domain/entities/Purchase.ts'
import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository.ts'
import type { ISupplierRepository } from '@domain/repositories/ISupplierRepository.ts'
import type {
  CreatePurchaseRequestDto,
  PurchaseDto,
  PurchaseSummaryDto,
} from '@application/dto/PurchaseDto.ts'
import { mapPurchaseToDto } from '@application/mappers/PurchaseMapper.ts'

export class ListPurchasesUseCase {
  private readonly purchaseRepository: IPurchaseRepository

  constructor(purchaseRepository: IPurchaseRepository) {
    this.purchaseRepository = purchaseRepository
  }

  async execute(): Promise<{ purchases: PurchaseDto[]; summary: PurchaseSummaryDto }> {
    const purchases = await this.purchaseRepository.getAll()
    const purchaseDtos = purchases.map(mapPurchaseToDto)

    return {
      purchases: purchaseDtos,
      summary: {
        totalCompras: purchaseDtos.length,
        montoTotal: purchaseDtos.reduce((sum, purchase) => sum + purchase.total, 0),
        productosIngresados: purchaseDtos.reduce(
          (sum, purchase) => sum + purchase.cantidadProductos,
          0,
        ),
      },
    }
  }
}

export class CreatePurchaseUseCase {
  private readonly productRepository: IProductRepository
  private readonly supplierRepository: ISupplierRepository
  private readonly purchaseRepository: IPurchaseRepository

  constructor(
    productRepository: IProductRepository,
    supplierRepository: ISupplierRepository,
    purchaseRepository: IPurchaseRepository,
  ) {
    this.productRepository = productRepository
    this.supplierRepository = supplierRepository
    this.purchaseRepository = purchaseRepository
  }

  async execute(request: CreatePurchaseRequestDto): Promise<PurchaseDto> {
    if (!request.items.length) {
      throw new BusinessRuleError('Agrega al menos un producto a la compra')
    }

    const supplier = await this.supplierRepository.getById(request.proveedorId)
    if (!supplier || !supplier.activo) {
      throw new BusinessRuleError('Selecciona un proveedor válido')
    }

    const purchaseItems: PurchaseItem[] = []

    for (const cartItem of request.items) {
      if (cartItem.cantidad <= 0) {
        throw new BusinessRuleError('La cantidad debe ser mayor a cero')
      }

      if (cartItem.precioCosto < 0) {
        throw new BusinessRuleError('El precio de costo no puede ser negativo')
      }

      const product = await this.productRepository.getById(cartItem.productoId)
      if (!product || !product.activo) {
        throw new BusinessRuleError(`Producto "${cartItem.nombre}" no disponible`)
      }

      purchaseItems.push(
        PurchaseItem.create(
          product.id,
          product.codigo,
          product.nombre,
          cartItem.cantidad,
          cartItem.precioCosto,
        ),
      )
    }

    const { subtotal, total } = calculatePurchaseTotals(purchaseItems)

    const purchase = await this.purchaseRepository.create({
      items: purchaseItems,
      subtotal,
      total,
      proveedorId: supplier.id,
      proveedorNombre: supplier.nombre,
      observaciones: request.observaciones?.trim() || null,
      registradoPorId: request.registradoPorId,
      registradoPorNombre: request.registradoPorNombre,
    })

    return mapPurchaseToDto(purchase)
  }
}
