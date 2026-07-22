import type { Product } from '@domain/entities/Product.ts'

export interface CreateProductData {
  codigo: string
  nombre: string
  precioVenta: number
  precioCosto: number
  stock: number
  stockMinimo: number
  unidadMedida: string
  categoria: string
}

export interface UpdateProductData {
  nombre: string
  precioVenta: number
  precioCosto: number
  stock: number
  stockMinimo: number
  unidadMedida: string
  categoria: string
  activo: boolean
}

export interface IProductRepository {
  getAll(): Promise<Product[]>
  getAllActive(): Promise<Product[]>
  getById(id: string): Promise<Product | null>
  getByCode(codigo: string): Promise<Product | null>
  search(query: string): Promise<Product[]>
  codeExists(codigo: string, excludeId?: string): Promise<boolean>
  create(data: CreateProductData): Promise<Product>
  update(id: string, data: UpdateProductData): Promise<Product>
  delete(id: string): Promise<void>
}
