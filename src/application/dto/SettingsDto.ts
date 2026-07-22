export interface StoreSettingsDto {
  nombreComercial: string
  razonSocial: string
  ruc: string
  direccion: string
  telefono: string
  emailContacto: string
  simboloMoneda: string
  mensajeBoleta: string
}

export type UpdateStoreSettingsRequestDto = StoreSettingsDto
