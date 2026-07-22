import { useState } from 'react'
import { AlertCircle, CheckCircle2, RefreshCw, Truck } from 'lucide-react'
import { PurchaseStats } from '@presentation/components/purchases/PurchaseStats.tsx'
import { PurchaseTable } from '@presentation/components/purchases/PurchaseTable.tsx'
import { CreatePurchaseModal } from '@presentation/components/purchases/CreatePurchaseModal.tsx'
import { usePurchases } from '@presentation/hooks/usePurchases.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import { Button } from '@presentation/components/ui/Button.tsx'

export function ComprasPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('compras:write')

  const {
    purchases,
    summary,
    suppliers,
    isLoading,
    isSaving,
    error,
    successMessage,
    setError,
    setSuccessMessage,
    loadPurchases,
    createPurchase,
    searchProducts,
  } = usePurchases()

  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Truck size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Compras</h2>
            <p className="text-sm text-slate-500">
              Registra compras a proveedores e ingresa mercadería al inventario
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadPurchases}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} />
            Actualizar
          </button>
          {canWrite && (
            <Button onClick={() => setIsModalOpen(true)}>+ Nueva compra</Button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          <span className="flex-1">{successMessage}</span>
          <button type="button" onClick={() => setSuccessMessage(null)}>✕</button>
        </div>
      )}

      <PurchaseStats summary={summary} />
      <PurchaseTable purchases={purchases} isLoading={isLoading} />

      <CreatePurchaseModal
        isOpen={isModalOpen}
        isSaving={isSaving}
        suppliers={suppliers}
        onClose={() => setIsModalOpen(false)}
        onSearchProducts={searchProducts}
        onConfirm={createPurchase}
      />
    </div>
  )
}
