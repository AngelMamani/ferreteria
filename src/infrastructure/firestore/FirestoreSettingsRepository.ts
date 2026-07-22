import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { StoreSettings } from '@domain/entities/StoreSettings.ts'
import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { ISettingsRepository, UpdateStoreSettingsData } from '@domain/repositories/ISettingsRepository.ts'
import { firestore } from '@infrastructure/firebase/firebase.config.ts'
import { FIRESTORE_COLLECTIONS } from '@shared/constants/firestore.constants.ts'
import { DEFAULT_STORE_SETTINGS, SETTINGS_DOCUMENT_ID } from '@shared/constants/settings.constants.ts'

interface StoreSettingsDocument extends Partial<UpdateStoreSettingsData> {
  updatedAt?: unknown
}

function mapDocument(data: StoreSettingsDocument): StoreSettings {
  return StoreSettings.reconstitute({
    nombreComercial: data.nombreComercial ?? DEFAULT_STORE_SETTINGS.nombreComercial,
    razonSocial: data.razonSocial ?? DEFAULT_STORE_SETTINGS.razonSocial,
    ruc: data.ruc ?? DEFAULT_STORE_SETTINGS.ruc,
    direccion: data.direccion ?? DEFAULT_STORE_SETTINGS.direccion,
    telefono: data.telefono ?? DEFAULT_STORE_SETTINGS.telefono,
    emailContacto: data.emailContacto ?? DEFAULT_STORE_SETTINGS.emailContacto,
    simboloMoneda: data.simboloMoneda ?? DEFAULT_STORE_SETTINGS.simboloMoneda,
    mensajeBoleta: data.mensajeBoleta ?? DEFAULT_STORE_SETTINGS.mensajeBoleta,
  })
}

function mapFirestoreError(error: unknown): BusinessRuleError {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code?: string }).code)

    if (code === 'permission-denied') {
      return new BusinessRuleError(
        'Sin permisos para guardar. Publica las reglas de Firestore para configuracion.',
      )
    }
  }

  if (error instanceof Error && error.message) {
    return new BusinessRuleError(error.message)
  }

  return new BusinessRuleError('No se pudo guardar la configuración en Firestore')
}

export class FirestoreSettingsRepository implements ISettingsRepository {
  private readonly docRef = doc(
    firestore,
    FIRESTORE_COLLECTIONS.SETTINGS,
    SETTINGS_DOCUMENT_ID,
  )

  async get(): Promise<StoreSettings> {
    try {
      const snapshot = await getDoc(this.docRef)

      if (!snapshot.exists()) {
        return StoreSettings.createDefault()
      }

      return mapDocument(snapshot.data() as StoreSettingsDocument)
    } catch (error) {
      throw mapFirestoreError(error)
    }
  }

  async update(data: UpdateStoreSettingsData): Promise<StoreSettings> {
    try {
      await setDoc(
        this.docRef,
        {
          ...data,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      )

      const snapshot = await getDoc(this.docRef)

      if (!snapshot.exists()) {
        return StoreSettings.reconstitute(data)
      }

      return mapDocument(snapshot.data() as StoreSettingsDocument)
    } catch (error) {
      throw mapFirestoreError(error)
    }
  }
}
