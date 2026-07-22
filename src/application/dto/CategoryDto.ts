export interface CategoryDto {
  id: string
  nombre: string
  descripcion: string | null
  activo: boolean
}

export interface CreateCategoryRequestDto {
  nombre: string
  descripcion?: string
}

export interface UpdateCategoryRequestDto {
  descripcion?: string
  activo: boolean
}
