export interface ClientProps {
  id: string
  nombreCompleto: string
  dni: string
  telefono: string | null
  activo: boolean
}

export class Client {
  readonly id: string
  readonly nombreCompleto: string
  readonly dni: string
  readonly telefono: string | null
  readonly activo: boolean

  private constructor(props: ClientProps) {
    this.id = props.id
    this.nombreCompleto = props.nombreCompleto
    this.dni = props.dni
    this.telefono = props.telefono
    this.activo = props.activo
  }

  static create(props: Omit<ClientProps, 'id'> & { id: string }): Client {
    const nombreCompleto = props.nombreCompleto.trim()
    const dni = props.dni.trim()

    if (!nombreCompleto) throw new Error('El nombre completo es obligatorio')
    if (!/^\d{8}$/.test(dni)) throw new Error('El DNI debe tener 8 dígitos')

    return new Client({
      id: props.id,
      nombreCompleto,
      dni,
      telefono: props.telefono?.trim() || null,
      activo: props.activo,
    })
  }

  static reconstitute(props: ClientProps): Client {
    return new Client(props)
  }
}
