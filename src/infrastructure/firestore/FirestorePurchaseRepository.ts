import {
  collection,
  doc,
  getDocs,
  query,
  where,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { Purchase, PurchaseItem } from '@domain/entities/Purchase.ts'
import { PurchaseStatus } from '@domain/enums/PurchaseStatus.ts'
import type { CreatePurchaseInput, IPurchaseRepository } from '@domain/repositories/IPurchaseRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'
import {
  buildPurchaseNumber,
  buildPurchaseNumberPrefix,
  parsePurchaseNumberSequence,
} from '@shared/utils/purchaseNumber.ts'

interface PurchaseDocument {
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
  total: number
  proveedorId: string
  proveedorNombre: string
  observaciones: string | null
  estado: string
  registradoPorId: string
  registradoPorNombre: string
  createdAt: Timestamp
}

function mapPurchaseDoc(id: string, data: PurchaseDocument): Purchase {
  const items = data.items.map((item) => PurchaseItem.reconstitute(item))

  return Purchase.reconstitute({
    id,
    numero: data.numero,
    items,
    subtotal: data.subtotal,
    total: data.total,
    proveedorId: data.proveedorId,
    proveedorNombre: data.proveedorNombre,
    observaciones: data.observaciones,
    estado: data.estado as PurchaseStatus,
    registradoPorId: data.registradoPorId,
    registradoPorNombre: data.registradoPorNombre,
    createdAt: data.createdAt.toDate(),
  })
}

export class FirestorePurchaseRepository implements IPurchaseRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.PURCHASES)

  async getNextPurchaseNumber(proveedorId: string, proveedorNombre: string): Promise<string> {
    const prefix = buildPurchaseNumberPrefix(proveedorNombre)
    const q = query(this.collectionRef, where('proveedorId', '==', proveedorId))
    const snapshot = await getDocs(q)

    let maxSequence = 0

    for (const purchaseDoc of snapshot.docs) {
      const numero = purchaseDoc.data().numero as string
      const sequence = parsePurchaseNumberSequence(numero, prefix)

      if (sequence !== null) {
        maxSequence = Math.max(maxSequence, sequence)
      }
    }

    return buildPurchaseNumber(proveedorNombre, maxSequence + 1)
  }

  async create(input: CreatePurchaseInput): Promise<Purchase> {
    const numero = await this.getNextPurchaseNumber(input.proveedorId, input.proveedorNombre)
    const purchaseRef = doc(collection(firestore, FIRESTORE_COLLECTIONS.PURCHASES))

    await runTransaction(firestore, async (transaction) => {
      const stockUpdates: Array<{
        ref: ReturnType<typeof doc>
        newStock: number
        newCost: number
      }> = []

      for (const item of input.items) {
        const productRef = doc(firestore, FIRESTORE_COLLECTIONS.PRODUCTS, item.productoId)
        const productSnap = await transaction.get(productRef)

        if (!productSnap.exists()) {
          throw new Error(`Producto no encontrado: ${item.nombre}`)
        }

        const currentStock = productSnap.data().stock as number

        stockUpdates.push({
          ref: productRef,
          newStock: currentStock + item.cantidad,
          newCost: item.precioUnitario,
        })
      }

      for (const { ref, newStock, newCost } of stockUpdates) {
        transaction.update(ref, {
          stock: newStock,
          precioCosto: newCost,
          updatedAt: serverTimestamp(),
        })
      }

      transaction.set(purchaseRef, {
        numero,
        items: input.items.map((item) => item.toPlainObject()),
        subtotal: input.subtotal,
        total: input.total,
        proveedorId: input.proveedorId,
        proveedorNombre: input.proveedorNombre,
        observaciones: input.observaciones,
        estado: PurchaseStatus.Completada,
        registradoPorId: input.registradoPorId,
        registradoPorNombre: input.registradoPorNombre,
        createdAt: serverTimestamp(),
      })
    })

    const items = input.items.map((item) => PurchaseItem.reconstitute(item.toPlainObject()))

    return Purchase.reconstitute({
      id: purchaseRef.id,
      numero,
      items,
      subtotal: input.subtotal,
      total: input.total,
      proveedorId: input.proveedorId,
      proveedorNombre: input.proveedorNombre,
      observaciones: input.observaciones,
      estado: PurchaseStatus.Completada,
      registradoPorId: input.registradoPorId,
      registradoPorNombre: input.registradoPorNombre,
      createdAt: new Date(),
    })
  }

  async getAll(): Promise<Purchase[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((purchaseDoc) => mapPurchaseDoc(purchaseDoc.id, purchaseDoc.data() as PurchaseDocument))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }
}
