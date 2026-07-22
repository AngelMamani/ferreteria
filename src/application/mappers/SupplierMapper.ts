import type { Supplier } from '@domain/entities/Supplier.ts'
import type { SupplierDto } from '@application/dto/SupplierDto.ts'

export function mapSupplierToDto(supplier: Supplier): SupplierDto {
  return {
    id: supplier.id,
    nombre: supplier.nombre,
    ruc: supplier.ruc,
    telefono: supplier.telefono,
    email: supplier.email,
    activo: supplier.activo,
  }
}
