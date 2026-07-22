import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { ISupplierRepository } from '@domain/repositories/ISupplierRepository.ts'
import type {
  CreateSupplierRequestDto,
  SupplierDto,
  UpdateSupplierRequestDto,
} from '@application/dto/SupplierDto.ts'
import { mapSupplierToDto } from '@application/mappers/SupplierMapper.ts'

export class ListSuppliersUseCase {
  private readonly supplierRepository: ISupplierRepository

  constructor(supplierRepository: ISupplierRepository) {
    this.supplierRepository = supplierRepository
  }

  async execute(onlyActive = false): Promise<SupplierDto[]> {
    const suppliers = onlyActive
      ? await this.supplierRepository.getAllActive()
      : await this.supplierRepository.getAll()

    return suppliers.map(mapSupplierToDto)
  }
}

export class CreateSupplierUseCase {
  private readonly supplierRepository: ISupplierRepository

  constructor(supplierRepository: ISupplierRepository) {
    this.supplierRepository = supplierRepository
  }

  async execute(request: CreateSupplierRequestDto): Promise<SupplierDto> {
    const nombre = request.nombre.trim()

    if (!nombre) throw new BusinessRuleError('El nombre del proveedor es obligatorio')

    const exists = await this.supplierRepository.nameExists(nombre)
    if (exists) throw new BusinessRuleError(`El proveedor "${nombre}" ya existe`)

    const supplier = await this.supplierRepository.create({
      nombre,
      ruc: request.ruc?.trim() || null,
      telefono: request.telefono?.trim() || null,
      email: request.email?.trim() || null,
    })

    return mapSupplierToDto(supplier)
  }
}

export class UpdateSupplierUseCase {
  private readonly supplierRepository: ISupplierRepository

  constructor(supplierRepository: ISupplierRepository) {
    this.supplierRepository = supplierRepository
  }

  async execute(id: string, request: UpdateSupplierRequestDto): Promise<SupplierDto> {
    const existing = await this.supplierRepository.getById(id)
    if (!existing) throw new BusinessRuleError('Proveedor no encontrado')

    const supplier = await this.supplierRepository.update(id, {
      ruc: request.ruc?.trim() || null,
      telefono: request.telefono?.trim() || null,
      email: request.email?.trim() || null,
      activo: request.activo,
    })

    return mapSupplierToDto(supplier)
  }
}
