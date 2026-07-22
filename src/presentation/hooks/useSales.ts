import { useCallback, useEffect, useState } from 'react'
import type { SaleDto } from '@application/dto/PosDto.ts'
import type { SaleSummaryDto } from '@application/dto/SaleListDto.ts'
import { container } from '@infrastructure/di/container.ts'

const EMPTY_SUMMARY: SaleSummaryDto = {
  totalVentas: 0,
  montoTotal: 0,
  descuentos: 0,
  ventasCaseros: 0,
  efectivo: 0,
  yape: 0,
  productosVendidos: 0,
}

export function useSales() {
  const [sales, setSales] = useState<SaleDto[]>([])
  const [summary, setSummary] = useState<SaleSummaryDto>(EMPTY_SUMMARY)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadSales = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await container.listSalesUseCase.execute()
      setSales(result.sales)
      setSummary(result.summary)
    } catch {
      setError('No se pudieron cargar las ventas')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSales()
  }, [loadSales])

  return {
    sales,
    summary,
    isLoading,
    error,
    setError,
    loadSales,
  }
}
