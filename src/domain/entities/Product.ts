export interface ProductProps {
  id: string
  codigo: string
  nombre: string
  precioVenta: number
  precioCosto: number
  stock: number
  stockMinimo: number
  unidadMedida: string
  categoria: string
  activo: boolean
}

export class Product {
  readonly id: string
  readonly codigo: string
  readonly nombre: string
  readonly precioVenta: number
  readonly precioCosto: number
  readonly stock: number
  readonly stockMinimo: number
  readonly unidadMedida: string
  readonly categoria: string
  readonly activo: boolean

  private constructor(props: ProductProps) {
    this.id = props.id
    this.codigo = props.codigo
    this.nombre = props.nombre
    this.precioVenta = props.precioVenta
    this.precioCosto = props.precioCosto
    this.stock = props.stock
    this.stockMinimo = props.stockMinimo
    this.unidadMedida = props.unidadMedida
    this.categoria = props.categoria
    this.activo = props.activo
  }

  static create(props: Omit<ProductProps, 'id'> & { id?: string }): Product {
    const codigo = props.codigo.trim().toUpperCase()

    if (!codigo) throw new Error('El código es obligatorio')
    if (!props.nombre.trim()) throw new Error('El nombre es obligatorio')
    if (props.precioVenta < 0) throw new Error('Precio de venta inválido')
    if (props.precioCosto < 0) throw new Error('Precio de costo inválido')
    if (props.stock < 0) throw new Error('Stock inválido')

    return new Product({
      id: props.id ?? codigo,
      codigo,
      nombre: props.nombre.trim(),
      precioVenta: props.precioVenta,
      precioCosto: props.precioCosto,
      stock: props.stock,
      stockMinimo: props.stockMinimo,
      unidadMedida: props.unidadMedida,
      categoria: props.categoria,
      activo: props.activo,
    })
  }

  static reconstitute(props: ProductProps): Product {
    return new Product(props)
  }

  get tieneStock(): boolean {
    return this.stock > 0 && this.activo
  }

  get stockBajo(): boolean {
    return this.stock <= this.stockMinimo
  }

  get sinStock(): boolean {
    return this.stock === 0
  }

  get margen(): number {
    if (this.precioCosto === 0) return 0
    return Math.round(((this.precioVenta - this.precioCosto) / this.precioCosto) * 100)
  }

  toPlainObject(): ProductProps {
    return {
      id: this.id,
      codigo: this.codigo,
      nombre: this.nombre,
      precioVenta: this.precioVenta,
      precioCosto: this.precioCosto,
      stock: this.stock,
      stockMinimo: this.stockMinimo,
      unidadMedida: this.unidadMedida,
      categoria: this.categoria,
      activo: this.activo,
    }
  }
}
