import { DEFAULT_STORE_SETTINGS } from '@shared/constants/settings.constants.ts'

export interface StoreSettingsProps {
  nombreComercial: string
  razonSocial: string
  ruc: string
  direccion: string
  telefono: string
  emailContacto: string
  simboloMoneda: string
  mensajeBoleta: string
}

export class StoreSettings {
  readonly nombreComercial: string
  readonly razonSocial: string
  readonly ruc: string
  readonly direccion: string
  readonly telefono: string
  readonly emailContacto: string
  readonly simboloMoneda: string
  readonly mensajeBoleta: string

  private constructor(props: StoreSettingsProps) {
    this.nombreComercial = props.nombreComercial
    this.razonSocial = props.razonSocial
    this.ruc = props.ruc
    this.direccion = props.direccion
    this.telefono = props.telefono
    this.emailContacto = props.emailContacto
    this.simboloMoneda = props.simboloMoneda
    this.mensajeBoleta = props.mensajeBoleta
  }

  static createDefault(): StoreSettings {
    return new StoreSettings({ ...DEFAULT_STORE_SETTINGS })
  }

  static reconstitute(props: StoreSettingsProps): StoreSettings {
    return new StoreSettings(props)
  }

  toPlainObject(): StoreSettingsProps {
    return {
      nombreComercial: this.nombreComercial,
      razonSocial: this.razonSocial,
      ruc: this.ruc,
      direccion: this.direccion,
      telefono: this.telefono,
      emailContacto: this.emailContacto,
      simboloMoneda: this.simboloMoneda,
      mensajeBoleta: this.mensajeBoleta,
    }
  }
}
