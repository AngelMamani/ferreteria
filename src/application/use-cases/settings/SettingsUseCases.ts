import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import type { ISettingsRepository } from '@domain/repositories/ISettingsRepository.ts'
import type {
  StoreSettingsDto,
  UpdateStoreSettingsRequestDto,
} from '@application/dto/SettingsDto.ts'
import { mapStoreSettingsToDto } from '@application/mappers/SettingsMapper.ts'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RUC_PATTERN = /^\d{11}$/

function validateSettings(request: UpdateStoreSettingsRequestDto): UpdateStoreSettingsRequestDto {
  const nombreComercial = request.nombreComercial.trim()

  if (!nombreComercial) {
    throw new BusinessRuleError('El nombre comercial es obligatorio')
  }

  if (!request.simboloMoneda.trim()) {
    throw new BusinessRuleError('El símbolo de moneda es obligatorio')
  }

  const emailContacto = request.emailContacto.trim()

  if (emailContacto && !EMAIL_PATTERN.test(emailContacto)) {
    throw new BusinessRuleError('El correo de contacto no es válido')
  }

  const ruc = request.ruc.trim()

  if (ruc && !RUC_PATTERN.test(ruc)) {
    throw new BusinessRuleError('El RUC debe tener 11 dígitos')
  }

  return {
    nombreComercial,
    razonSocial: request.razonSocial.trim(),
    ruc,
    direccion: request.direccion.trim(),
    telefono: request.telefono.trim(),
    emailContacto,
    simboloMoneda: request.simboloMoneda.trim(),
    mensajeBoleta: request.mensajeBoleta.trim(),
  }
}

export class GetStoreSettingsUseCase {
  private readonly settingsRepository: ISettingsRepository

  constructor(settingsRepository: ISettingsRepository) {
    this.settingsRepository = settingsRepository
  }

  async execute(): Promise<StoreSettingsDto> {
    const settings = await this.settingsRepository.get()
    return mapStoreSettingsToDto(settings)
  }
}

export class UpdateStoreSettingsUseCase {
  private readonly settingsRepository: ISettingsRepository

  constructor(settingsRepository: ISettingsRepository) {
    this.settingsRepository = settingsRepository
  }

  async execute(request: UpdateStoreSettingsRequestDto): Promise<StoreSettingsDto> {
    const validated = validateSettings(request)
    const settings = await this.settingsRepository.update(validated)
    return mapStoreSettingsToDto(settings)
  }
}
