import { useEffect, useRef, useState } from 'react'
import { AlertCircle, RefreshCw, ShoppingCart } from 'lucide-react'
import { ProductSearchBar } from '@presentation/components/pos/ProductSearchBar.tsx'
import { ProductGrid } from '@presentation/components/pos/ProductGrid.tsx'
import { CartPanel } from '@presentation/components/pos/CartPanel.tsx'
import { MobileCart } from '@presentation/components/pos/MobileCart.tsx'
import { CheckoutModal } from '@presentation/components/pos/CheckoutModal.tsx'
import { SaleReceiptModal } from '@presentation/components/pos/SaleReceiptModal.tsx'
import { usePos } from '@presentation/hooks/usePos.ts'
import { useAuth } from '@presentation/hooks/useAuth.ts'

export function VentasPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('ventas:write')
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false)
  const prevCartCount = useRef(0)

  const {
    products,
    clients,
    isLoading,
    searchQuery,
    error,
    isProcessing,
    setError,
    handleSearch,
    handleScanCode,
    checkout,
    reloadProducts,
    cartItems,
    selectedClient,
    metodoPago,
    summary,
    addProduct,
    updateQuantity,
    removeItem,
    setSelectedClient,
    setDescuento,
    setMetodoPago,
    clearCart,
    isCheckoutOpen,
    isReceiptOpen,
    lastSale,
    setCheckoutOpen,
    setReceiptOpen,
  } = usePos()

  const hasCartItems = cartItems.length > 0

  useEffect(() => {
    if (summary.cantidadItems > 0 && prevCartCount.current === 0) {
      setIsMobileCartOpen(true)
    }
    if (summary.cantidadItems === 0) {
      setIsMobileCartOpen(false)
    }
    prevCartCount.current = summary.cantidadItems
  }, [summary.cantidadItems])

  const handleAddProduct = (product: (typeof products)[0]) => {
    if (!canWrite) return
    addProduct(product)
  }

  const handleCheckout = () => {
    if (!canWrite) return
    setIsMobileCartOpen(false)
    setCheckoutOpen(true)
  }

  const handleClearCart = () => {
    clearCart()
    setIsMobileCartOpen(false)
  }

  return (
    <div className="-m-4 flex h-[calc(100svh-4rem)] flex-col lg:-m-6">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
            <ShoppingCart size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Punto de Venta</h2>
            <p className="text-xs text-slate-500">Registra ventas y descuenta stock</p>
          </div>
        </div>
        <button
          type="button"
          onClick={reloadProducts}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={14} />
          <span className="hidden sm:inline">Actualizar</span>
        </button>
      </div>

      {error && (
        <div className="mx-4 mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 lg:mx-6">
          <AlertCircle size={16} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            ✕
          </button>
        </div>
      )}

      <div
        className={`flex flex-1 flex-col overflow-hidden p-4 lg:flex-row lg:gap-6 lg:p-6 ${
          hasCartItems ? 'pb-24 lg:pb-6' : ''
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden lg:w-[65%]">
          <ProductSearchBar
            value={searchQuery}
            onChange={handleSearch}
            onScan={handleScanCode}
          />
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <ProductGrid
              products={products}
              isLoading={isLoading}
              onAddProduct={handleAddProduct}
            />
          </div>
        </div>

        <div className="hidden min-h-0 lg:block lg:w-[35%]">
          <CartPanel
            items={cartItems}
            clients={clients}
            selectedClient={selectedClient}
            subtotal={summary.subtotal}
            descuento={summary.descuento}
            total={summary.total}
            cantidadItems={summary.cantidadItems}
            metodoPago={metodoPago}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeItem}
            onSelectClient={setSelectedClient}
            onSetDescuento={setDescuento}
            onSetMetodoPago={setMetodoPago}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
          />
        </div>
      </div>

      <MobileCart
        isOpen={isMobileCartOpen}
        items={cartItems}
        clients={clients}
        selectedClient={selectedClient}
        subtotal={summary.subtotal}
        descuento={summary.descuento}
        total={summary.total}
        cantidadItems={summary.cantidadItems}
        metodoPago={metodoPago}
        onOpen={() => setIsMobileCartOpen(true)}
        onClose={() => setIsMobileCartOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onSelectClient={setSelectedClient}
        onSetDescuento={setDescuento}
        onSetMetodoPago={setMetodoPago}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        total={summary.total}
        cantidadItems={summary.cantidadItems}
        selectedClient={selectedClient}
        isProcessing={isProcessing}
        onConfirm={checkout}
        onCancel={() => setCheckoutOpen(false)}
      />

      <SaleReceiptModal
        sale={lastSale}
        isOpen={isReceiptOpen}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  )
}
