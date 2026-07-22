export interface ClientDto {
  id: string
  nombreCompleto: string
  dni: string
  telefono: string | null
  activo: boolean
}

export interface CreateClientRequestDto {
  nombreCompleto: string
  dni: string
  telefono?: string
}

export interface UpdateClientRequestDto {
  nombreCompleto: string
  telefono?: string
  activo: boolean
}
