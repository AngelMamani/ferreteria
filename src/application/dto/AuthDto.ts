export interface LoginRequestDto {
  email: string
  password: string
  trap?: string
}

export interface AuthUserDto {
  id: string
  nombre: string
  email: string
  rol: string
  iniciales: string
}

export interface AuthResponseDto {
  user: AuthUserDto
  accessToken: string
  refreshToken: string
  expiresAt: number
}

export interface SessionDto {
  user: AuthUserDto
  accessToken: string
  expiresAt: number
}
