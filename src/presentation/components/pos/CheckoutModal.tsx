import { Loader2, Star } from 'lucide-react'
import { Button } from '@presentation/components/ui/Button.tsx'
import { formatCurrency } from '@shared/utils/format.ts'
import type { SelectedClientDto } from '@application/dto/PosDto.ts'

interface CheckoutModalProps {
  isOpen: boolean
  total: number
  cantidadItems: number
  selectedClient: SelectedClientDto | null
  isProcessing: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function CheckoutModal({
  isOpen,
  total,
  cantidadItems,
  selectedClient,
  isProcessing,
  onConfirm,
  onCancel,
}: CheckoutModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-800">Confirmar venta</h3>
        <p className="mt-2 text-sm text-slate-500">
          {cantidadItems} producto(s) · Total a cobrar
        </p>
        <p className="mt-3 text-3xl font-bold text-primary-600">{formatCurrency(total)}</p>
        {selectedClient && (
          <div className="mt-3 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-purple-700">
              <Star size={12} className="fill-purple-500 text-purple-500" />
              Cliente casero
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">{selectedClient.nombreCompleto}</p>
            <p className="text-xs text-slate-500">DNI {selectedClient.dni}</p>
          </div>
        )}
        <p className="mt-2 text-xs text-slate-400">
          Se descontará el stock automáticamente al confirmar.
        </p>

        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onCancel} disabled={isProcessing}>
            Cancelar
          </Button>
          <Button className="flex-1" onClick={onConfirm} disabled={isProcessing} isLoading={isProcessing}>
            Confirmar cobro
          </Button>
        </div>

        {isProcessing && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={16} className="animate-spin" />
            Procesando venta...
          </div>
        )}
      </div>
    </div>
  )
}
