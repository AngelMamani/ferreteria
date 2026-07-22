export interface SupplierProps {
  id: string
  nombre: string
  ruc: string | null
  telefono: string | null
  email: string | null
  activo: boolean
}

export class Supplier {
  readonly id: string
  readonly nombre: string
  readonly ruc: string | null
  readonly telefono: string | null
  readonly email: string | null
  readonly activo: boolean

  private constructor(props: SupplierProps) {
    this.id = props.id
    this.nombre = props.nombre
    this.ruc = props.ruc
    this.telefono = props.telefono
    this.email = props.email
    this.activo = props.activo
  }

  static create(props: Omit<SupplierProps, 'id'> & { id: string }): Supplier {
    const nombre = props.nombre.trim()
    if (!nombre) throw new Error('El nombre del proveedor es obligatorio')

    return new Supplier({
      id: props.id,
      nombre,
      ruc: props.ruc?.trim() || null,
      telefono: props.telefono?.trim() || null,
      email: props.email?.trim() || null,
      activo: props.activo,
    })
  }

  static reconstitute(props: SupplierProps): Supplier {
    return new Supplier(props)
  }
}

export function createSupplierSlug(nombre: string): string {
  return nombre
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}
