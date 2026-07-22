import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { IClientRepository } from '@domain/repositories/IClientRepository.ts'
import type {
  ClientDto,
  CreateClientRequestDto,
  UpdateClientRequestDto,
} from '@application/dto/ClientDto.ts'
import { mapClientToDto } from '@application/mappers/ClientMapper.ts'

export class ListClientsUseCase {
  private readonly clientRepository: IClientRepository

  constructor(clientRepository: IClientRepository) {
    this.clientRepository = clientRepository
  }

  async execute(onlyActive = false): Promise<ClientDto[]> {
    const clients = onlyActive
      ? await this.clientRepository.getAllActive()
      : await this.clientRepository.getAll()

    return clients.map(mapClientToDto)
  }
}

export class CreateClientUseCase {
  private readonly clientRepository: IClientRepository

  constructor(clientRepository: IClientRepository) {
    this.clientRepository = clientRepository
  }

  async execute(request: CreateClientRequestDto): Promise<ClientDto> {
    const nombreCompleto = request.nombreCompleto.trim()
    const dni = request.dni.trim()

    if (!nombreCompleto) {
      throw new BusinessRuleError('El nombre completo es obligatorio')
    }

    if (!/^\d{8}$/.test(dni)) {
      throw new BusinessRuleError('El DNI debe tener 8 dígitos')
    }

    const exists = await this.clientRepository.dniExists(dni)
    if (exists) {
      throw new BusinessRuleError(`Ya existe un cliente con DNI ${dni}`)
    }

    const client = await this.clientRepository.create({
      nombreCompleto,
      dni,
      telefono: request.telefono?.trim() || null,
    })

    return mapClientToDto(client)
  }
}

export class UpdateClientUseCase {
  private readonly clientRepository: IClientRepository

  constructor(clientRepository: IClientRepository) {
    this.clientRepository = clientRepository
  }

  async execute(id: string, request: UpdateClientRequestDto): Promise<ClientDto> {
    const existing = await this.clientRepository.getById(id)
    if (!existing) throw new BusinessRuleError('Cliente no encontrado')

    const nombreCompleto = request.nombreCompleto.trim()
    if (!nombreCompleto) {
      throw new BusinessRuleError('El nombre completo es obligatorio')
    }

    const client = await this.clientRepository.update(id, {
      nombreCompleto,
      telefono: request.telefono?.trim() || null,
      activo: request.activo,
    })

    return mapClientToDto(client)
  }
}
