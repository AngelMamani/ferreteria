export class BusinessRuleError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BusinessRuleError'
  }
}

export class InsufficientStockError extends BusinessRuleError {
  constructor(productName: string, available: number) {
    super(`Stock insuficiente para "${productName}". Disponible: ${available}`)
    this.name = 'InsufficientStockError'
  }
}
