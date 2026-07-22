import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { Client } from '@domain/entities/Client.ts'
import type {
  CreateClientData,
  IClientRepository,
  UpdateClientData,
} from '@domain/repositories/IClientRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'

interface ClientDocument {
  nombreCompleto: string
  dni: string
  telefono: string | null
  activo: boolean
}

function mapClientDoc(id: string, data: ClientDocument): Client {
  return Client.reconstitute({
    id,
    nombreCompleto: data.nombreCompleto,
    dni: data.dni,
    telefono: data.telefono,
    activo: data.activo ?? true,
  })
}

export class FirestoreClientRepository implements IClientRepository {
  private readonly collectionRef = collection(firestore, FIRESTORE_COLLECTIONS.CLIENTS)

  async getAll(): Promise<Client[]> {
    const snapshot = await getDocs(this.collectionRef)

    return snapshot.docs
      .map((clientDoc) => mapClientDoc(clientDoc.id, clientDoc.data() as ClientDocument))
      .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto))
  }

  async getAllActive(): Promise<Client[]> {
    const all = await this.getAll()
    return all.filter((client) => client.activo)
  }

  async getById(id: string): Promise<Client | null> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.CLIENTS, id)
    const snapshot = await getDoc(docRef)
    if (!snapshot.exists()) return null
    return mapClientDoc(snapshot.id, snapshot.data() as ClientDocument)
  }

  async dniExists(dni: string, excludeId?: string): Promise<boolean> {
    const normalized = dni.trim()
    const all = await this.getAll()

    return all.some(
      (client) => client.dni === normalized && (!excludeId || client.id !== excludeId),
    )
  }

  async create(data: CreateClientData): Promise<Client> {
    const client = Client.create({
      id: data.dni.trim(),
      nombreCompleto: data.nombreCompleto,
      dni: data.dni,
      telefono: data.telefono,
      activo: true,
    })

    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.CLIENTS, client.id)

    await setDoc(docRef, {
      nombreCompleto: client.nombreCompleto,
      dni: client.dni,
      telefono: client.telefono,
      activo: client.activo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return client
  }

  async update(id: string, data: UpdateClientData): Promise<Client> {
    const docRef = doc(firestore, FIRESTORE_COLLECTIONS.CLIENTS, id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new Error('Cliente no encontrado')
    }

    const current = mapClientDoc(snapshot.id, snapshot.data() as ClientDocument)
    const nombreCompleto = data.nombreCompleto.trim()

    if (!nombreCompleto) {
      throw new Error('El nombre completo es obligatorio')
    }

    await updateDoc(docRef, {
      nombreCompleto,
      telefono: data.telefono?.trim() || null,
      activo: data.activo,
      updatedAt: serverTimestamp(),
    })

    return Client.reconstitute({
      id: current.id,
      nombreCompleto,
      dni: current.dni,
      telefono: data.telefono?.trim() || null,
      activo: data.activo,
    })
  }
}
