import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type { ProductDto } from '@application/dto/PosDto.ts'
import { mapProductToDto } from '@application/mappers/PosMapper.ts'

export class SearchProductsUseCase {
  private readonly productRepository: IProductRepository

  constructor(productRepository: IProductRepository) {
    this.productRepository = productRepository
  }

  async execute(query: string): Promise<ProductDto[]> {
    const products = query.trim()
      ? await this.productRepository.search(query.trim())
      : await this.productRepository.getAllActive()

    return products.map(mapProductToDto)
  }
}
