import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'
import type { SeedUserProfile } from '@shared/constants/demo.constants.ts'

export class FirestoreConnectionService {
  async testConnection(): Promise<boolean> {
    try {
      const testRef = doc(firestore, FIRESTORE_COLLECTIONS.USERS, '__connection_test__')
      await getDoc(testRef)
      return true
    } catch {
      return false
    }
  }

  async seedUserProfile(profile: SeedUserProfile): Promise<void> {
    if (profile.uid.startsWith('REEMPLAZAR')) {
      throw new Error('Debe reemplazar el UID con el de Firebase Authentication')
    }

    const userRef = doc(firestore, FIRESTORE_COLLECTIONS.USERS, profile.uid)
    await setDoc(userRef, {
      nombre: profile.nombre,
      email: profile.email,
      rol: profile.rol,
      activo: profile.activo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
}
