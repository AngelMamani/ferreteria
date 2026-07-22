import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth'
import { FirebaseError } from 'firebase/app'
import type {
  AuthSession,
  IAuthRepository,
} from '@domain/repositories/IAuthRepository.ts'
import type { Email } from '@domain/value-objects/Email.ts'
import type { Password } from '@domain/value-objects/Password.ts'
import {
  AuthenticationError,
  RateLimitError,
} from '@domain/errors/DomainErrors.ts'
import { firebaseAuth } from '@infrastructure/firebase/firebase.config.ts'
import { FirestoreUserRepository } from '@infrastructure/firestore/FirestoreUserRepository.ts'

function mapFirebaseAuthError(error: FirebaseError): AuthenticationError | RateLimitError {
  switch (error.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return new AuthenticationError()
    case 'auth/too-many-requests':
      return new RateLimitError('Demasiados intentos. Intente más tarde')
    case 'auth/user-disabled':
      return new AuthenticationError('Usuario desactivado')
    default:
      return new AuthenticationError('Error al iniciar sesión')
  }
}

export class FirebaseAuthRepository implements IAuthRepository {
  private readonly userRepository: FirestoreUserRepository

  constructor(userRepository?: FirestoreUserRepository) {
    this.userRepository = userRepository ?? new FirestoreUserRepository()
  }

  private async buildSessionFromFirebaseUser(
    firebaseUser: FirebaseUser,
  ): Promise<AuthSession> {
    const user = await this.userRepository.getByUid(firebaseUser.uid)
    const tokenResult = await firebaseUser.getIdTokenResult()
    const accessToken = tokenResult.token

    return {
      user,
      accessToken,
      refreshToken: firebaseUser.refreshToken,
      expiresAt: new Date(tokenResult.expirationTime).getTime(),
    }
  }

  async login(email: Email, password: Password): Promise<AuthSession> {
    try {
      const credential = await signInWithEmailAndPassword(
        firebaseAuth,
        email.value,
        password.value,
      )

      return this.buildSessionFromFirebaseUser(credential.user)
    } catch (error) {
      if (error instanceof FirebaseError) {
        throw mapFirebaseAuthError(error)
      }
      throw new AuthenticationError('Error al iniciar sesión')
    }
  }

  async logout(): Promise<void> {
    await signOut(firebaseAuth)
  }

  async refreshSession(_refreshToken: string): Promise<AuthSession> {
    const firebaseUser = firebaseAuth.currentUser

    if (!firebaseUser) {
      throw new AuthenticationError('Sesión expirada')
    }

    await firebaseUser.getIdToken(true)
    return this.buildSessionFromFirebaseUser(firebaseUser)
  }

  async validateAccessToken(_token: string): Promise<import('@domain/entities/User.ts').User | null> {
    const firebaseUser = firebaseAuth.currentUser

    if (!firebaseUser) {
      return null
    }

    try {
      return await this.userRepository.getByUid(firebaseUser.uid)
    } catch {
      return null
    }
  }

  async restoreSession(): Promise<AuthSession | null> {
    const firebaseUser = firebaseAuth.currentUser

    if (!firebaseUser) {
      return null
    }

    try {
      return await this.buildSessionFromFirebaseUser(firebaseUser)
    } catch {
      return null
    }
  }

  subscribeToAuthChanges(
    callback: (session: AuthSession | null) => void,
  ): () => void {
    return onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null)
        return
      }

      try {
        const session = await this.buildSessionFromFirebaseUser(firebaseUser)
        callback(session)
      } catch {
        callback(null)
      }
    })
  }

  waitForAuthReady(): Promise<void> {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(firebaseAuth, () => {
        unsubscribe()
        resolve()
      })
    })
  }
}
