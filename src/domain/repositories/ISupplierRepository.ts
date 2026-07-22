import type { Supplier } from '@domain/entities/Supplier.ts'

export interface CreateSupplierData {
  nombre: string
  ruc: string | null
  telefono: string | null
  email: string | null
}

export interface UpdateSupplierData {
  ruc: string | null
  telefono: string | null
  email: string | null
  activo: boolean
}

export interface ISupplierRepository {
  getAll(): Promise<Supplier[]>
  getAllActive(): Promise<Supplier[]>
  getById(id: string): Promise<Supplier | null>
  nameExists(nombre: string, excludeId?: string): Promise<boolean>
  create(data: CreateSupplierData): Promise<Supplier>
  update(id: string, data: UpdateSupplierData): Promise<Supplier>
}
