export function normalizeCodeSegment(value: string, maxLength = 4): string {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()

  return normalized.slice(0, maxLength) || 'GEN'
}

export function buildProductCodePrefix(categoria: string, nombre: string): string {
  const categoryPart = normalizeCodeSegment(categoria, 4)
  const words = nombre.trim().split(/\s+/).filter((word) => word.length > 1)
  const nameSource = words[0] ?? nombre
  const namePart = normalizeCodeSegment(nameSource, 4)

  return `${categoryPart}-${namePart}`
}

export function generateRandomCodeSuffix(): number {
  return Math.floor(Math.random() * 900) + 100
}

export function buildProductCode(categoria: string, nombre: string, suffix: number): string {
  return `${buildProductCodePrefix(categoria, nombre)}-${String(suffix).padStart(3, '0')}`
}

export async function generateUniqueProductCode(
  categoria: string,
  nombre: string,
  codeExists: (codigo: string) => Promise<boolean>,
): Promise<string> {
  const maxAttempts = 100

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const codigo = buildProductCode(categoria, nombre, generateRandomCodeSuffix())
    if (!(await codeExists(codigo))) {
      return codigo
    }
  }

  throw new Error('No se pudo generar un código único para el producto')
}
