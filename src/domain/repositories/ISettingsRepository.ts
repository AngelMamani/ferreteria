import type { StoreSettings } from '@domain/entities/StoreSettings.ts'
import type { StoreSettingsProps } from '@domain/entities/StoreSettings.ts'

export type UpdateStoreSettingsData = StoreSettingsProps

export interface ISettingsRepository {
  get(): Promise<StoreSettings>
  update(data: UpdateStoreSettingsData): Promise<StoreSettings>
}
