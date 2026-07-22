import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type { ProductDetailDto, InventoryStatsDto } from '@application/dto/PosDto.ts'
import { mapProductToDetailDto } from '@application/mappers/PosMapper.ts'
import { ValidateProductCategoryUseCase } from '@application/use-cases/categories/CategoryUseCases.ts'
import { generateUniqueProductCode } from '@shared/utils/productCode.ts'
import type { StockStatusFilter } from '@shared/constants/inventory.constants.ts'
import { STOCK_STATUS } from '@shared/constants/inventory.constants.ts'

export class ListProductsUseCase {
  private readonly productRepository: IProductRepository

  constructor(productRepository: IProductRepository) {
    this.productRepository = productRepository
  }

  async execute(query = '', filter: StockStatusFilter = STOCK_STATUS.ALL): Promise<{
    products: ProductDetailDto[]
    stats: InventoryStatsDto
  }> {
    let products = query.trim()
      ? await this.productRepository.search(query.trim())
      : await this.productRepository.getAll()

    const allProducts = products.map(mapProductToDetailDto)

    const stats: InventoryStatsDto = {
      total: allProducts.length,
      activos: allProducts.filter((p) => p.activo).length,
      stockBajo: allProducts.filter((p) => p.activo && p.stockBajo && !p.sinStock).length,
      sinStock: allProducts.filter((p) => p.activo && p.sinStock).length,
    }

    products = this.applyFilter(products, filter)

    return {
      products: products.map(mapProductToDetailDto),
      stats,
    }
  }

  private applyFilter(
    products: import('@domain/entities/Product.ts').Product[],
    filter: StockStatusFilter,
  ) {
    switch (filter) {
      case STOCK_STATUS.ACTIVE:
        return products.filter((p) => p.activo)
      case STOCK_STATUS.INACTIVE:
        return products.filter((p) => !p.activo)
      case STOCK_STATUS.LOW:
        return products.filter((p) => p.activo && p.stockBajo && !p.sinStock)
      case STOCK_STATUS.OUT:
        return products.filter((p) => p.activo && p.sinStock)
      default:
        return products
    }
  }
}

export class CreateProductUseCase {
  private readonly productRepository: IProductRepository
  private readonly validateProductCategoryUseCase: ValidateProductCategoryUseCase

  constructor(
    productRepository: IProductRepository,
    validateProductCategoryUseCase: ValidateProductCategoryUseCase,
  ) {
    this.productRepository = productRepository
    this.validateProductCategoryUseCase = validateProductCategoryUseCase
  }

  async execute(
    request: import('@application/dto/PosDto.ts').CreateProductRequestDto,
  ): Promise<ProductDetailDto> {
    if (!request.nombre.trim()) throw new BusinessRuleError('El nombre es obligatorio')

    await this.validateProductCategoryUseCase.execute(request.categoria)

    const codigo = await generateUniqueProductCode(
      request.categoria,
      request.nombre,
      (code) => this.productRepository.codeExists(code),
    )

    const product = await this.productRepository.create({
      ...request,
      codigo,
    })

    return mapProductToDetailDto(product)
  }
}

export class UpdateProductUseCase {
  private readonly productRepository: IProductRepository
  private readonly validateProductCategoryUseCase: ValidateProductCategoryUseCase

  constructor(
    productRepository: IProductRepository,
    validateProductCategoryUseCase: ValidateProductCategoryUseCase,
  ) {
    this.productRepository = productRepository
    this.validateProductCategoryUseCase = validateProductCategoryUseCase
  }

  async execute(
    id: string,
    request: import('@application/dto/PosDto.ts').UpdateProductRequestDto,
  ): Promise<ProductDetailDto> {
    if (!request.nombre.trim()) throw new BusinessRuleError('El nombre es obligatorio')

    await this.validateProductCategoryUseCase.execute(request.categoria)

    const existing = await this.productRepository.getById(id)
    if (!existing) throw new BusinessRuleError('Producto no encontrado')

    const product = await this.productRepository.update(id, request)
    return mapProductToDetailDto(product)
  }
}

export class GetProductByIdUseCase {
  private readonly productRepository: IProductRepository

  constructor(productRepository: IProductRepository) {
    this.productRepository = productRepository
  }

  async execute(id: string): Promise<ProductDetailDto | null> {
    const product = await this.productRepository.getById(id)
    return product ? mapProductToDetailDto(product) : null
  }
}

export class DeleteProductUseCase {
  private readonly productRepository: IProductRepository

  constructor(productRepository: IProductRepository) {
    this.productRepository = productRepository
  }

  async execute(id: string): Promise<void> {
    const existing = await this.productRepository.getById(id)
    if (!existing) throw new BusinessRuleError('Producto no encontrado')

    await this.productRepository.delete(id)
  }
}
