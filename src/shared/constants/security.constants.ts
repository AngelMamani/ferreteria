export const SECURITY_CONFIG = {
  TOKEN_EXPIRY_HOURS: 8,
  REFRESH_TOKEN_EXPIRY_DAYS: 7,
  MAX_LOGIN_ATTEMPTS: 3,
  MAX_GLOBAL_ATTEMPTS: 6,
  LOCKOUT_BASE_MS: 30 * 60 * 1000,
  LOCKOUT_MAX_MS: 24 * 60 * 60 * 1000,
  GLOBAL_LOCKOUT_MS: 60 * 60 * 1000,
  MIN_ATTEMPT_INTERVAL_MS: 2500,
  FAILED_LOGIN_DELAY_MS: 2000,
  SESSION_STORAGE_KEY: 'ferreteria_session',
  RATE_LIMIT_STORAGE_KEY: 'ferreteria_rate_limit',
  GENERIC_AUTH_ERROR:
    'Acceso denegado. Credenciales inválidas o usuario no autorizado.',
  HONEYPOT_TRIGGERED_ERROR:
    'No se pudo verificar el acceso. Intente nuevamente más tarde.',
} as const

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  VENTAS: '/ventas',
  REGISTRO_VENTAS: '/registro-ventas',
  INVENTARIO: '/inventario',
  CATEGORIAS: '/categorias',
  CLIENTES: '/clientes',
  PROVEEDORES: '/proveedores',
  COMPRAS: '/compras',
  REPORTES: '/reportes',
  USUARIOS: '/usuarios',
  CONFIGURACION: '/configuracion',
} as const
