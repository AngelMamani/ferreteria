import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  runTransaction,
  serverTimestamp,
  limit,
  setDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore'
import { Product } from '@domain/entities/Product.ts'
import { Sale, SaleItem } from '@domain/entities/Sale.ts'
import { SaleStatus } from '@domain/enums/SaleStatus.ts'
import type { PaymentMethod } from '@domain/enums/PaymentMethod.ts'
import type {
  CreateProductData,
  IProductRepository,
  UpdateProductData,
} from '@domain/repositories/IProductRepository.ts'
import type { CreateSaleInput, ISaleRepository } from '@domain/repositories/ISaleRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'
import { generateUniqueRandomSaleNumber } from '@shared/utils/saleNumber.ts'

interface ProductDocument {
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

function mapProductDoc(id: string, data: ProductDocument): Product {
  return Product.reconstitute({
    id,
    codigo: data.codigo,
    nombre: data.nombre,
    precioVenta: data.precioVenta ?? 0,
    precioCosto: data.precioCosto ?? 0,
    stock: data.stock ?? 0,
    stockMinimo: data.stockMinimo ?? 5,
    unidadMedida: data.unidadMedida ?? 'unidad',
    categoria: data.categoria ?? 'Ferretería',
    activo: data.activo ?? true,
  })
}

export class FirestoreProductRepository implements IProductRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.PRODUCTS)

  async getAll(): Promise<Product[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((d) => mapProductDoc(d.id, d.data() as ProductDocument))
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
  }

  async getAllActive(): Promise<Product[]> {
    const all = await this.getAll()
    return all.filter((p) => p.activo)
  }

  async getById(id: string): Promise<Product | null> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.PRODUCTS, id)
    const snapshot = await getDoc(docRef)
    if (!snapshot.exists()) return null
    return mapProductDoc(snapshot.id, snapshot.data() as ProductDocument)
  }

  async getByCode(codigo: string): Promise<Product | null> {
    const normalized = codigo.trim().toUpperCase()
    const q = query(this.collectionRef, where('codigo', '==', normalized), limit(1))
    const snapshot = await getDocs(q)
    if (snapshot.empty) return null
    const first = snapshot.docs[0]!
    const product = mapProductDoc(first.id, first.data() as ProductDocument)
    return product.activo ? product : null
  }

  async search(queryText: string): Promise<Product[]> {
    const all = await this.getAll()
    const term = queryText.toLowerCase()

    return all.filter(
      (p) =>
        p.nombre.toLowerCase().includes(term) ||
        p.codigo.toLowerCase().includes(term) ||
        p.categoria.toLowerCase().includes(term),
    )
  }

  async codeExists(codigo: string, excludeId?: string): Promise<boolean> {
    const normalized = codigo.trim().toUpperCase()
    const existing = await this.getById(normalized)
    if (!existing) {
      const q = query(this.collectionRef, where('codigo', '==', normalized), limit(1))
      const snapshot = await getDocs(q)
      if (snapshot.empty) return false
      const found = snapshot.docs[0]!
      return excludeId ? found.id !== excludeId : true
    }
    return excludeId ? existing.id !== excludeId : true
  }

  async create(data: CreateProductData): Promise<Product> {
    const codigo = data.codigo.trim().toUpperCase()
    const product = Product.create({ ...data, codigo, activo: true })
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.PRODUCTS, codigo)

    await setDoc(docRef, {
      codigo: product.codigo,
      nombre: product.nombre,
      precioVenta: product.precioVenta,
      precioCosto: product.precioCosto,
      stock: product.stock,
      stockMinimo: product.stockMinimo,
      unidadMedida: product.unidadMedida,
      categoria: product.categoria,
      activo: product.activo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return product
  }

  async update(id: string, data: UpdateProductData): Promise<Product> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.PRODUCTS, id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new Error('Producto no encontrado')
    }

    const current = mapProductDoc(snapshot.id, snapshot.data() as ProductDocument)

    await updateDoc(docRef, {
      nombre: data.nombre.trim(),
      precioVenta: data.precioVenta,
      precioCosto: data.precioCosto,
      stock: data.stock,
      stockMinimo: data.stockMinimo,
      unidadMedida: data.unidadMedida,
      categoria: data.categoria,
      activo: data.activo,
      updatedAt: serverTimestamp(),
    })

    return Product.reconstitute({
      id: current.id,
      codigo: current.codigo,
      nombre: data.nombre.trim(),
      precioVenta: data.precioVenta,
      precioCosto: data.precioCosto,
      stock: data.stock,
      stockMinimo: data.stockMinimo,
      unidadMedida: data.unidadMedida,
      categoria: data.categoria,
      activo: data.activo,
    })
  }

  async delete(id: string): Promise<void> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.PRODUCTS, id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new Error('Producto no encontrado')
    }

    await deleteDoc(docRef)
  }
}

export class FirestoreSaleRepository implements ISaleRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.SALES)

  async getAll(): Promise<Sale[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((saleDoc) => mapSaleDoc(saleDoc.id, saleDoc.data() as SaleDocument))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async getNextSaleNumber(): Promise<string> {
    const snapshot = await getDocs(this.collectionRef)
    const existingNumbers = new Set(
      snapshot.docs.map((saleDoc) => saleDoc.data().numero as string),
    )

    return generateUniqueRandomSaleNumber(existingNumbers)
  }

  async create(input: CreateSaleInput): Promise<Sale> {
    const numero = await this.getNextSaleNumber()
    const saleRef = doc(collection(firestore, FIRESTORE_COLLECTIONS.SALES))

    await runTransaction(firestore, async (transaction) => {
      const stockUpdates: Array<{ ref: ReturnType<typeof doc>; newStock: number }> = []

      for (const item of input.items) {
        const productRef = doc(firestore, FIRESTORE_COLLECTIONS.PRODUCTS, item.productoId)
        const productSnap = await transaction.get(productRef)

        if (!productSnap.exists()) {
          throw new Error(`Producto no encontrado: ${item.nombre}`)
        }

        const currentStock = productSnap.data().stock as number

        if (currentStock < item.cantidad) {
          throw new Error(`Stock insuficiente para: ${item.nombre}`)
        }

        stockUpdates.push({
          ref: productRef,
          newStock: currentStock - item.cantidad,
        })
      }

      for (const { ref, newStock } of stockUpdates) {
        transaction.update(ref, {
          stock: newStock,
          updatedAt: serverTimestamp(),
        })
      }

      transaction.set(saleRef, {
        numero,
        items: input.items.map((item) => item.toPlainObject()),
        subtotal: input.subtotal,
        descuento: input.descuento,
        igv: input.igv,
        total: input.total,
        metodoPago: input.metodoPago,
        estado: SaleStatus.Completada,
        vendedorId: input.vendedorId,
        vendedorNombre: input.vendedorNombre,
        clienteId: input.clienteId,
        clienteNombre: input.clienteNombre,
        clienteDni: input.clienteDni,
        createdAt: serverTimestamp(),
      })
    })

    const items = input.items.map((item) => SaleItem.reconstitute(item.toPlainObject()))

    return Sale.reconstitute({
      id: saleRef.id,
      numero,
      items,
      subtotal: input.subtotal,
      descuento: input.descuento,
      igv: input.igv,
      total: input.total,
      metodoPago: input.metodoPago as PaymentMethod,
      estado: SaleStatus.Completada,
      vendedorId: input.vendedorId,
      vendedorNombre: input.vendedorNombre,
      clienteId: input.clienteId ?? null,
      clienteNombre: input.clienteNombre ?? null,
      clienteDni: input.clienteDni ?? null,
      createdAt: new Date(),
    })
  }
}

interface SaleDocument {
  numero: string
  items: Array<{
    productoId: string
    codigo: string
    nombre: string
    cantidad: number
    precioUnitario: number
    subtotal: number
  }>
  subtotal: number
  descuento: number
  igv: number
  total: number
  metodoPago: string
  estado: string
  vendedorId: string
  vendedorNombre: string
  clienteId: string | null
  clienteNombre: string | null
  clienteDni: string | null
  createdAt: Timestamp
}

function mapSaleDoc(id: string, data: SaleDocument): Sale {
  const items = data.items.map((item) => SaleItem.reconstitute(item))

  return Sale.reconstitute({
    id,
    numero: data.numero,
    items,
    subtotal: data.subtotal,
    descuento: data.descuento,
    igv: data.igv,
    total: data.total,
    metodoPago: data.metodoPago as PaymentMethod,
    estado: data.estado as import('@domain/enums/SaleStatus.ts').SaleStatus,
    vendedorId: data.vendedorId,
    vendedorNombre: data.vendedorNombre,
    clienteId: data.clienteId ?? null,
    clienteNombre: data.clienteNombre ?? null,
    clienteDni: data.clienteDni ?? null,
    createdAt: data.createdAt.toDate(),
  })
}
