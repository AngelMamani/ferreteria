import { BusinessRuleError } from '@domain/errors/BusinessErrors.ts'
import { UserRole } from '@domain/enums/UserRole.ts'
import type { IUserRepository } from '@domain/repositories/IUserRepository.ts'
import type { FirebaseUserAuthService } from '@infrastructure/auth/FirebaseUserAuthService.ts'
import type {
  CreateUserRequestDto,
  UpdateUserRequestDto,
  UserDto,
  UserSummaryDto,
} from '@application/dto/UserDto.ts'
import { mapUserToDto } from '@application/mappers/UserMapper.ts'

const VALID_ROLES = new Set<string>(Object.values(UserRole))
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function buildSummary(users: UserDto[]): UserSummaryDto {
  const porRol = Object.values(UserRole).reduce(
    (accumulator, rol) => {
      accumulator[rol] = users.filter((user) => user.rol === rol).length
      return accumulator
    },
    {} as Record<UserRole, number>,
  )

  return {
    total: users.length,
    activos: users.filter((user) => user.activo).length,
    inactivos: users.filter((user) => !user.activo).length,
    porRol,
  }
}

export class ListUsersUseCase {
  private readonly userRepository: IUserRepository

  constructor(userRepository: IUserRepository) {
    this.userRepository = userRepository
  }

  async execute(): Promise<{ users: UserDto[]; summary: UserSummaryDto }> {
    const users = (await this.userRepository.getAll()).map(mapUserToDto)

    return {
      users,
      summary: buildSummary(users),
    }
  }
}

export class CreateUserUseCase {
  private readonly userRepository: IUserRepository
  private readonly userAuthService: FirebaseUserAuthService

  constructor(userRepository: IUserRepository, userAuthService: FirebaseUserAuthService) {
    this.userRepository = userRepository
    this.userAuthService = userAuthService
  }

  async execute(request: CreateUserRequestDto): Promise<UserDto> {
    const nombre = request.nombre.trim()
    const email = request.email.trim().toLowerCase()

    if (!nombre) {
      throw new BusinessRuleError('El nombre es obligatorio')
    }

    if (!EMAIL_PATTERN.test(email)) {
      throw new BusinessRuleError('El correo electrónico no es válido')
    }

    if (request.password.length < 8) {
      throw new BusinessRuleError('La contraseña debe tener al menos 8 caracteres')
    }

    if (!VALID_ROLES.has(request.rol)) {
      throw new BusinessRuleError('Rol no válido')
    }

    if (await this.userRepository.emailExists(email)) {
      throw new BusinessRuleError('Ya existe un usuario con ese correo')
    }

    const uid = await this.userAuthService.createUser(email, request.password)

    try {
      const user = await this.userRepository.createProfile(uid, {
        nombre,
        email,
        rol: request.rol,
      })

      return mapUserToDto(user)
    } catch (error) {
      throw error instanceof BusinessRuleError
        ? error
        : new BusinessRuleError('Usuario creado en Auth, pero falló el perfil en Firestore')
    }
  }
}

export class UpdateUserUseCase {
  private readonly userRepository: IUserRepository

  constructor(userRepository: IUserRepository) {
    this.userRepository = userRepository
  }

  async execute(id: string, request: UpdateUserRequestDto): Promise<UserDto> {
    const existing = await this.userRepository.getById(id)

    if (!existing) {
      throw new BusinessRuleError('Usuario no encontrado')
    }

    const nombre = request.nombre.trim()

    if (!nombre) {
      throw new BusinessRuleError('El nombre es obligatorio')
    }

    if (!VALID_ROLES.has(request.rol)) {
      throw new BusinessRuleError('Rol no válido')
    }

    if (id === request.actorUserId && !request.activo) {
      throw new BusinessRuleError('No puedes desactivar tu propia cuenta')
    }

    if (id === request.actorUserId && request.rol !== UserRole.Admin) {
      throw new BusinessRuleError('No puedes cambiar tu propio rol de administrador')
    }

    const user = await this.userRepository.update(id, {
      nombre,
      rol: request.rol,
      activo: request.activo,
    })

    return mapUserToDto(user)
  }
}
