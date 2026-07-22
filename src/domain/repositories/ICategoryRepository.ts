import type { Category } from '@domain/entities/Category.ts'

export interface CreateCategoryData {
  nombre: string
  descripcion: string | null
}

export interface UpdateCategoryData {
  descripcion: string | null
  activo: boolean
}

export interface ICategoryRepository {
  getAll(): Promise<Category[]>
  getAllActive(): Promise<Category[]>
  getById(id: string): Promise<Category | null>
  getByName(nombre: string): Promise<Category | null>
  nameExists(nombre: string, excludeId?: string): Promise<boolean>
  create(data: CreateCategoryData): Promise<Category>
  update(id: string, data: UpdateCategoryData): Promise<Category>
}
