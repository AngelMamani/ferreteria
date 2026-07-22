import { create } from 'zustand'
import type { CartItemDto, SaleDto, SelectedClientDto } from '@application/dto/PosDto.ts'
import { roundMoney } from '@domain/entities/Sale.ts'
import { POS_CONFIG } from '@shared/constants/pos.constants.ts'
import { PaymentMethod } from '@domain/enums/PaymentMethod.ts'

interface PosState {
  cartItems: CartItemDto[]
  selectedClient: SelectedClientDto | null
  descuento: number
  metodoPago: string
  lastSale: SaleDto | null
  isCheckoutOpen: boolean
  isReceiptOpen: boolean

  addProduct: (product: {
    id: string
    codigo: string
    nombre: string
    precioVenta: number
    stock: number
  }) => void
  updateQuantity: (productoId: string, cantidad: number) => void
  removeItem: (productoId: string) => void
  setSelectedClient: (client: SelectedClientDto | null) => void
  setDescuento: (descuento: number) => void
  setMetodoPago: (metodo: string) => void
  clearCart: () => void
  setLastSale: (sale: SaleDto | null) => void
  setCheckoutOpen: (open: boolean) => void
  setReceiptOpen: (open: boolean) => void
  getSummary: () => {
    subtotal: number
    descuento: number
    total: number
    cantidadItems: number
  }
}

export const usePosStore = create<PosState>((set, get) => ({
  cartItems: [],
  selectedClient: null,
  descuento: 0,
  metodoPago: PaymentMethod.Efectivo,
  lastSale: null,
  isCheckoutOpen: false,
  isReceiptOpen: false,

  addProduct: (product) => {
    const { cartItems } = get()

    if (cartItems.length >= POS_CONFIG.MAX_CART_ITEMS) return

    const existing = cartItems.find((item) => item.productoId === product.id)

    if (existing) {
      if (existing.cantidad >= product.stock) return
      if (existing.cantidad >= POS_CONFIG.MAX_QUANTITY_PER_ITEM) return

      set({
        cartItems: cartItems.map((item) =>
          item.productoId === product.id
            ? {
                ...item,
                cantidad: item.cantidad + 1,
                subtotal: roundMoney((item.cantidad + 1) * item.precioUnitario),
              }
            : item,
        ),
      })
      return
    }

    if (product.stock <= 0) return

    set({
      cartItems: [
        ...cartItems,
        {
          productoId: product.id,
          codigo: product.codigo,
          nombre: product.nombre,
          precioUnitario: product.precioVenta,
          cantidad: 1,
          subtotal: product.precioVenta,
          stockDisponible: product.stock,
        },
      ],
    })
  },

  updateQuantity: (productoId, cantidad) => {
    if (cantidad <= 0) {
      get().removeItem(productoId)
      return
    }

    set({
      cartItems: get().cartItems.map((item) => {
        if (item.productoId !== productoId) return item
        const qty = Math.min(cantidad, item.stockDisponible, POS_CONFIG.MAX_QUANTITY_PER_ITEM)
        return {
          ...item,
          cantidad: qty,
          subtotal: roundMoney(qty * item.precioUnitario),
        }
      }),
    })
  },

  removeItem: (productoId) => {
    set({ cartItems: get().cartItems.filter((item) => item.productoId !== productoId) })
  },

  setSelectedClient: (selectedClient) => set({ selectedClient }),

  setDescuento: (descuento) => set({ descuento: Math.max(0, descuento) }),

  setMetodoPago: (metodoPago) => set({ metodoPago }),

  clearCart: () => set({ cartItems: [], descuento: 0, selectedClient: null }),

  setLastSale: (lastSale) => set({ lastSale }),

  setCheckoutOpen: (isCheckoutOpen) => set({ isCheckoutOpen }),

  setReceiptOpen: (isReceiptOpen) => set({ isReceiptOpen }),

  getSummary: () => {
    const { cartItems, descuento } = get()
    const subtotal = roundMoney(cartItems.reduce((sum, item) => sum + item.subtotal, 0))
    const total = roundMoney(Math.max(0, subtotal - descuento))
    const cantidadItems = cartItems.reduce((sum, item) => sum + item.cantidad, 0)

    return { subtotal, descuento, total, cantidadItems }
  },
}))
