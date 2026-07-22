import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { ICategoryRepository } from '@domain/repositories/ICategoryRepository.ts'
import type { IProductRepository } from '@domain/repositories/IProductRepository.ts'
import type {
  CategoryDto,
  CreateCategoryRequestDto,
  UpdateCategoryRequestDto,
} from '@application/dto/CategoryDto.ts'
import { mapCategoryToDto } from '@application/mappers/CategoryMapper.ts'

export class ListCategoriesUseCase {
  private readonly categoryRepository: ICategoryRepository

  constructor(categoryRepository: ICategoryRepository) {
    this.categoryRepository = categoryRepository
  }

  async execute(onlyActive = false): Promise<CategoryDto[]> {
    const categories = onlyActive
      ? await this.categoryRepository.getAllActive()
      : await this.categoryRepository.getAll()

    return categories.map(mapCategoryToDto)
  }
}

export class CreateCategoryUseCase {
  private readonly categoryRepository: ICategoryRepository

  constructor(categoryRepository: ICategoryRepository) {
    this.categoryRepository = categoryRepository
  }

  async execute(request: CreateCategoryRequestDto): Promise<CategoryDto> {
    const nombre = request.nombre.trim()

    if (!nombre) throw new BusinessRuleError('El nombre de la categoría es obligatorio')

    const exists = await this.categoryRepository.nameExists(nombre)
    if (exists) throw new BusinessRuleError(`La categoría "${nombre}" ya existe`)

    const category = await this.categoryRepository.create({
      nombre,
      descripcion: request.descripcion?.trim() || null,
    })

    return mapCategoryToDto(category)
  }
}

export class UpdateCategoryUseCase {
  private readonly categoryRepository: ICategoryRepository
  private readonly productRepository: IProductRepository

  constructor(
    categoryRepository: ICategoryRepository,
    productRepository: IProductRepository,
  ) {
    this.categoryRepository = categoryRepository
    this.productRepository = productRepository
  }

  async execute(id: string, request: UpdateCategoryRequestDto): Promise<CategoryDto> {
    const existing = await this.categoryRepository.getById(id)
    if (!existing) throw new BusinessRuleError('Categoría no encontrada')

    if (!request.activo) {
      const products = await this.productRepository.getAll()
      const hasProducts = products.some(
        (product) => product.categoria.toLowerCase() === existing.nombre.toLowerCase(),
      )

      if (hasProducts) {
        throw new BusinessRuleError(
          'No se puede desactivar una categoría con productos asociados',
        )
      }
    }

    const category = await this.categoryRepository.update(id, {
      descripcion: request.descripcion?.trim() || null,
      activo: request.activo,
    })

    return mapCategoryToDto(category)
  }
}

export class ValidateProductCategoryUseCase {
  private readonly categoryRepository: ICategoryRepository

  constructor(categoryRepository: ICategoryRepository) {
    this.categoryRepository = categoryRepository
  }

  async execute(categoriaNombre: string): Promise<void> {
    const category = await this.categoryRepository.getByName(categoriaNombre.trim())

    if (!category || !category.activo) {
      throw new BusinessRuleError('Selecciona una categoría válida y activa')
    }
  }
}
