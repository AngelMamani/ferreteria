import type { Client } from '@domain/entities/Client.ts'

export interface CreateClientData {
  nombreCompleto: string
  dni: string
  telefono: string | null
}

export interface UpdateClientData {
  nombreCompleto: string
  telefono: string | null
  activo: boolean
}

export interface IClientRepository {
  getAll(): Promise<Client[]>
  getAllActive(): Promise<Client[]>
  getById(id: string): Promise<Client | null>
  dniExists(dni: string, excludeId?: string): Promise<boolean>
  create(data: CreateClientData): Promise<Client>
  update(id: string, data: UpdateClientData): Promise<Client>
}
