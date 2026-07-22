import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { Supplier, createSupplierSlug } from '@domain/entities/Supplier.ts'
import type {
  CreateSupplierData,
  ISupplierRepository,
  UpdateSupplierData,
} from '@domain/repositories/ISupplierRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'

interface SupplierDocument {
  nombre: string
  ruc: string | null
  telefono: string | null
  email: string | null
  activo: boolean
}

function mapSupplierDoc(id: string, data: SupplierDocument): Supplier {
  return Supplier.reconstitute({
    id,
    nombre: data.nombre,
    ruc: data.ruc,
    telefono: data.telefono,
    email: data.email,
    activo: data.activo ?? true,
  })
}

export class FirestoreSupplierRepository implements ISupplierRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.SUPPLIERS)

  async getAll(): Promise<Supplier[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((supplierDoc) => mapSupplierDoc(supplierDoc.id, supplierDoc.data() as SupplierDocument))
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
  }

  async getAllActive(): Promise<Supplier[]> {
    const all = await this.getAll()
    return all.filter((supplier) => supplier.activo)
  }

  async getById(id: string): Promise<Supplier | null> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.SUPPLIERS, id)
    const snapshot = await getDoc(docRef)
    if (!snapshot.exists()) return null
    return mapSupplierDoc(snapshot.id, snapshot.data() as SupplierDocument)
  }

  async nameExists(nombre: string, excludeId?: string): Promise<boolean> {
    const normalized = nombre.trim().toLowerCase()
    const all = await this.getAll()

    return all.some(
      (supplier) =>
        supplier.nombre.toLowerCase() === normalized &&
        (!excludeId || supplier.id !== excludeId),
    )
  }

  async create(data: CreateSupplierData): Promise<Supplier> {
    const slug = createSupplierSlug(data.nombre)

    if (!slug) {
      throw new Error('Nombre de proveedor inválido')
    }

    const supplier = Supplier.create({
      id: slug,
      nombre: data.nombre,
      ruc: data.ruc,
      telefono: data.telefono,
      email: data.email,
      activo: true,
    })

    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.SUPPLIERS, supplier.id)

    await setDoc(docRef, {
      nombre: supplier.nombre,
      ruc: supplier.ruc,
      telefono: supplier.telefono,
      email: supplier.email,
      activo: supplier.activo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return supplier
  }

  async update(id: string, data: UpdateSupplierData): Promise<Supplier> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.SUPPLIERS, id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new Error('Proveedor no encontrado')
    }

    const current = mapSupplierDoc(snapshot.id, snapshot.data() as SupplierDocument)

    await updateDoc(docRef, {
      ruc: data.ruc,
      telefono: data.telefono,
      email: data.email,
      activo: data.activo,
      updatedAt: serverTimestamp(),
    })

    return Supplier.reconstitute({
      id: current.id,
      nombre: current.nombre,
      ruc: data.ruc,
      telefono: data.telefono,
      email: data.email,
      activo: data.activo,
    })
  }
}
