import { initializeApp, getApps, type FirebaseOptions } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
  signOut,
} from 'firebase/auth'
import { FirebaseError } from 'firebase/app'
import { firebaseApp } from '@infrastructure/firebase/firebase.config.ts'

const SECONDARY_APP_NAME = 'SecondaryAuth'

function getSecondaryAuth() {
  const existingApp = getApps().find((app) => app.name === SECONDARY_APP_NAME)

  if (existingApp) {
    return getAuth(existingApp)
  }

  const secondaryApp = initializeApp(firebaseApp.options as FirebaseOptions, SECONDARY_APP_NAME)
  return getAuth(secondaryApp)
}

export class FirebaseUserAuthService {
  async createUser(email: string, password: string): Promise<string> {
    const auth = getSecondaryAuth()

    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
      return credential.user.uid
    } catch (error) {
      if (error instanceof FirebaseError && error.code === 'auth/email-already-in-use') {
        throw new Error('El correo ya está registrado en Firebase Auth')
      }

      if (error instanceof FirebaseError && error.code === 'auth/weak-password') {
        throw new Error('La contraseña es demasiado débil')
      }

      if (error instanceof FirebaseError && error.code === 'auth/invalid-email') {
        throw new Error('El correo electrónico no es válido')
      }

      throw error instanceof Error ? error : new Error('No se pudo crear el usuario')
    } finally {
      await signOut(auth).catch(() => undefined)
    }
  }
}
