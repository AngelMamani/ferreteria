import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type { ProductDto } from '@application/dto/PosDto.ts'
import { mapProductToDto } from '@application/mappers/PosMapper.ts'

export class GetProductByCodeUseCase {
  private readonly productRepository: IProductRepository

  constructor(productRepository: IProductRepository) {
    this.productRepository = productRepository
  }

  async execute(codigo: string): Promise<ProductDto | null> {
    const product = await this.productRepository.getByCode(codigo.trim())
    return product ? mapProductToDto(product) : null
  }
}
