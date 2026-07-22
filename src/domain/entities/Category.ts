export interface CategoryProps {
  id: string
  nombre: string
  descripcion: string | null
  activo: boolean
}

export class Category {
  readonly id: string
  readonly nombre: string
  readonly descripcion: string | null
  readonly activo: boolean

  private constructor(props: CategoryProps) {
    this.id = props.id
    this.nombre = props.nombre
    this.descripcion = props.descripcion
    this.activo = props.activo
  }

  static create(props: Omit<CategoryProps, 'id'> & { id: string }): Category {
    const nombre = props.nombre.trim()

    if (!nombre) throw new Error('El nombre de la categoría es obligatorio')
    if (nombre.length > 60) throw new Error('El nombre no puede superar 60 caracteres')

    return new Category({
      id: props.id,
      nombre,
      descripcion: props.descripcion?.trim() || null,
      activo: props.activo,
    })
  }

  static reconstitute(props: CategoryProps): Category {
    return new Category(props)
  }
}

export function createCategorySlug(nombre: string): string {
  return nombre
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}
