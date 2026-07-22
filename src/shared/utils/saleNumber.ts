export function generateRandomSaleNumber(): string {
  const random = Math.floor(100000 + Math.random() * 900000)
  return `V-${random}`
}

export function generateUniqueRandomSaleNumber(existingNumbers: Set<string>): string {
  const maxAttempts = 100

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const numero = generateRandomSaleNumber()

    if (!existingNumbers.has(numero)) {
      return numero
    }
  }

  throw new Error('No se pudo generar un número de venta único')
}
