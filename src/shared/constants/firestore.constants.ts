export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  PRODUCTS: 'productos',
  CATEGORIES: 'categorias',
  BRANDS: 'marcas',
  CLIENTS: 'clientes',
  SUPPLIERS: 'proveedores',
  SALES: 'ventas',
  PURCHASES: 'compras',
  SETTINGS: 'configuracion',
} as const

export type FirestoreCollection =
  (typeof FIRESTORE_COLLECTIONS)[keyof typeof FIRESTORE_COLLECTIONS]
