import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { Category, createCategorySlug } from '@domain/entities/Category.ts'
import type {
  CreateCategoryData,
  ICategoryRepository,
  UpdateCategoryData,
} from '@domain/repositories/ICategoryRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'

interface CategoryDocument {
  nombre: string
  descripcion: string | null
  activo: boolean
}

function mapCategoryDoc(id: string, data: CategoryDocument): Category {
  return Category.reconstitute({
    id,
    nombre: data.nombre,
    descripcion: data.descripcion,
    activo: data.activo ?? true,
  })
}

export class FirestoreCategoryRepository implements ICategoryRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.CATEGORIES)

  async getAll(): Promise<Category[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((categoryDoc) => mapCategoryDoc(categoryDoc.id, categoryDoc.data() as CategoryDocument))
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
  }

  async getAllActive(): Promise<Category[]> {
    const all = await this.getAll()
    return all.filter((category) => category.activo)
  }

  async getById(id: string): Promise<Category | null> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.CATEGORIES, id)
    const snapshot = await getDoc(docRef)
    if (!snapshot.exists()) return null
    return mapCategoryDoc(snapshot.id, snapshot.data() as CategoryDocument)
  }

  async getByName(nombre: string): Promise<Category | null> {
    const normalized = nombre.trim()
    const q = query(this.collectionRef, where('nombre', '==', normalized), limit(1))
    const snapshot = await getDocs(q)

    if (snapshot.empty) {
      const all = await this.getAll()
      return (
        all.find((category) => category.nombre.toLowerCase() === normalized.toLowerCase()) ?? null
      )
    }

    const first = snapshot.docs[0]!
    return mapCategoryDoc(first.id, first.data() as CategoryDocument)
  }

  async nameExists(nombre: string, excludeId?: string): Promise<boolean> {
    const normalized = nombre.trim().toLowerCase()
    const all = await this.getAll()

    return all.some(
      (category) =>
        category.nombre.toLowerCase() === normalized &&
        (!excludeId || category.id !== excludeId),
    )
  }

  async create(data: CreateCategoryData): Promise<Category> {
    const slug = createCategorySlug(data.nombre)

    if (!slug) {
      throw new Error('Nombre de categoría inválido')
    }

    const category = Category.create({
      id: slug,
      nombre: data.nombre,
      descripcion: data.descripcion,
      activo: true,
    })

    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.CATEGORIES, category.id)

    await setDoc(docRef, {
      nombre: category.nombre,
      descripcion: category.descripcion,
      activo: category.activo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return category
  }

  async update(id: string, data: UpdateCategoryData): Promise<Category> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.CATEGORIES, id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new Error('Categoría no encontrada')
    }

    const current = mapCategoryDoc(snapshot.id, snapshot.data() as CategoryDocument)

    await updateDoc(docRef, {
      descripcion: data.descripcion,
      activo: data.activo,
      updatedAt: serverTimestamp(),
    })

    return Category.reconstitute({
      id: current.id,
      nombre: current.nombre,
      descripcion: data.descripcion,
      activo: data.activo,
    })
  }
}
