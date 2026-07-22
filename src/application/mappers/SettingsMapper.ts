import type { StoreSettings } from '@domain/entities/StoreSettings.ts'
import type { StoreSettingsDto } from '@application/dto/SettingsDto.ts'

export function mapStoreSettingsToDto(settings: StoreSettings): StoreSettingsDto {
  return settings.toPlainObject()
}
