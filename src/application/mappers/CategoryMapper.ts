import type { Category } from '@domain/entities/Category.ts'
import type { CategoryDto } from '@application/dto/CategoryDto.ts'

export function mapCategoryToDto(category: Category): CategoryDto {
  return {
    id: category.id,
    nombre: category.nombre,
    descripcion: category.descripcion,
    activo: category.activo,
  }
}
