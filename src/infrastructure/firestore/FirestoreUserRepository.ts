import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
} from 'firebase/firestore'
import { User } from '@domain/entities/User.ts'
import { UserRole } from '@domain/enums/UserRole.ts'
import { AuthenticationError } from '@domain/errors/DomainErrors.ts'
import type { UserRole as UserRoleType } from '@domain/enums/UserRole.ts'
import type {
  CreateUserData,
  IUserRepository,
  UpdateUserData,
} from '@domain/repositories/IUserRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'

export interface UserProfileDocument {
  nombre: string
  email: string
  rol: UserRoleType
  activo: boolean
}

const VALID_ROLES = new Set<string>(Object.values(UserRole))

function mapUserProfile(uid: string, data: UserProfileDocument, requireActive = true): User {
  if (!data.nombre?.trim()) {
    throw new AuthenticationError('Perfil de usuario incompleto')
  }

  if (!VALID_ROLES.has(data.rol)) {
    throw new AuthenticationError('Rol de usuario no válido')
  }

  if (requireActive && !data.activo) {
    throw new AuthenticationError('Usuario desactivado')
  }

  return User.reconstitute({
    id: uid,
    nombre: data.nombre,
    email: data.email,
    rol: data.rol,
    activo: data.activo ?? true,
  })
}

export class FirestoreUserRepository implements IUserRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.USERS)

  async getByUid(uid: string): Promise<User> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.USERS, uid)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new AuthenticationError(
        'Perfil no encontrado en Firestore. Contacte al administrador.',
      )
    }

    return mapUserProfile(uid, snapshot.data() as UserProfileDocument)
  }

  async getAll(): Promise<User[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((userDoc) =>
        mapUserProfile(userDoc.id, userDoc.data() as UserProfileDocument, false),
      )
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
  }

  async getById(id: string): Promise<User | null> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.USERS, id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) return null

    return mapUserProfile(snapshot.id, snapshot.data() as UserProfileDocument, false)
  }

  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const normalizedEmail = email.trim().toLowerCase()
    const usersQuery = query(this.collectionRef, where('email', '==', normalizedEmail))
    const snapshot = await getDocs(usersQuery)

    if (snapshot.empty) return false

    if (!excludeId) return true

    return snapshot.docs.some((userDoc) => userDoc.id !== excludeId)
  }

  async createProfile(id: string, data: CreateUserData): Promise<User> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.USERS, id)

    await setDoc(docRef, {
      nombre: data.nombre,
      email: data.email.trim().toLowerCase(),
      rol: data.rol,
      activo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return User.reconstitute({
      id,
      nombre: data.nombre,
      email: data.email.trim().toLowerCase(),
      rol: data.rol,
      activo: true,
    })
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    const existing = await this.getById(id)

    if (!existing) {
      throw new Error('Usuario no encontrado')
    }

    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.USERS, id)

    await updateDoc(docRef, {
      nombre: data.nombre,
      rol: data.rol,
      activo: data.activo,
      updatedAt: serverTimestamp(),
    })

    return User.reconstitute({
      id: existing.id,
      nombre: data.nombre,
      email: existing.email,
      rol: data.rol,
      activo: data.activo,
    })
  }

  async listByRole(rol: UserRoleType): Promise<User[]> {
    const usersQuery = query(this.collectionRef, where('rol', '==', rol), where('activo', '==', true))
    const snapshot = await getDocs(usersQuery)

    return snapshot.docs.map((userDoc) =>
      mapUserProfile(userDoc.id, userDoc.data() as UserProfileDocument),
    )
  }
}
