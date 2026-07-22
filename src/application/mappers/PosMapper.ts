import type { Product } from '@domain/entities/Product.ts'
import type { Sale } from '@domain/entities/Sale.ts'
import type { ProductDto, ProductDetailDto } from '@application/dto/PosDto.ts'

export function mapProductToDto(product: Product): ProductDto {
  return {
    id: product.id,
    codigo: product.codigo,
    nombre: product.nombre,
    precioVenta: product.precioVenta,
    stock: product.stock,
    unidadMedida: product.unidadMedida,
    activo: product.activo,
    tieneStock: product.tieneStock,
    stockBajo: product.stockBajo,
  }
}

export function mapProductToDetailDto(product: Product): ProductDetailDto {
  return {
    ...mapProductToDto(product),
    precioCosto: product.precioCosto,
    stockMinimo: product.stockMinimo,
    categoria: product.categoria,
    sinStock: product.sinStock,
    margen: product.margen,
  }
}

export function mapSaleToDto(sale: Sale): import('@application/dto/PosDto.ts').SaleDto {
  return {
    id: sale.id,
    numero: sale.numero,
    items: sale.items.map((item) => item.toPlainObject()),
    subtotal: sale.subtotal,
    descuento: sale.descuento,
    igv: sale.igv,
    total: sale.total,
    metodoPago: sale.metodoPago,
    vendedorNombre: sale.vendedorNombre,
    clienteId: sale.clienteId,
    clienteNombre: sale.clienteNombre,
    clienteDni: sale.clienteDni,
    createdAt: sale.createdAt.toISOString(),
  }
}
