export interface SupplierDto {
  id: string
  nombre: string
  ruc: string | null
  telefono: string | null
  email: string | null
  activo: boolean
}

export interface CreateSupplierRequestDto {
  nombre: string
  ruc?: string
  telefono?: string
  email?: string
}

export interface UpdateSupplierRequestDto {
  ruc?: string
  telefono?: string
  email?: string
  activo: boolean
}
