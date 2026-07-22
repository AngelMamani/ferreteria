import type { Client } from '@domain/entities/Client.ts'
import type { ClientDto } from '@application/dto/ClientDto.ts'

export function mapClientToDto(client: Client): ClientDto {
  return {
    id: client.id,
    nombreCompleto: client.nombreCompleto,
    dni: client.dni,
    telefono: client.telefono,
    activo: client.activo,
  }
}
