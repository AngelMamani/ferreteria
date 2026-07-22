/**
 * Seed de compras demo con código automático (proveedor + correlativo).
 * Ejecutar: npm run seed:purchases
 */

import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

function loadEnv() {
  const envPath = resolve(rootDir, '.env')
  const content = readFileSync(envPath, 'utf-8')
  const env = {}

  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const [key, ...rest] = trimmed.split('=')
    env[key] = rest.join('=')
  }

  return env
}

function normalizeCodeSegment(value, maxLength = 4) {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()

  return normalized.slice(0, maxLength) || 'GEN'
}

function buildPurchaseNumberPrefix(proveedorNombre) {
  const words = proveedorNombre.trim().split(/\s+/).filter((word) => word.length > 1)
  const nameSource = words[0] ?? proveedorNombre
  return normalizeCodeSegment(nameSource, 4)
}

function buildPurchaseNumber(proveedorNombre, sequence) {
  const prefix = buildPurchaseNumberPrefix(proveedorNombre)
  return `${prefix}-${String(sequence).padStart(6, '0')}`
}

function roundMoney(value) {
  return Math.round(value * 100) / 100
}

const env = loadEnv()
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID
const ADMIN_EMAIL = env.SEED_ADMIN_EMAIL ?? 'amamanim@unamad.edu.pe'
const ADMIN_PASSWORD = env.SEED_ADMIN_PASSWORD ?? 'Admin@Ferreteria2026!'
const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

const PURCHASES = [
  {
    id: 'seed-compra-001',
    supplierName: 'Distribuidora FerreMax S.A.C.',
    productMatch: 'Martillo',
    cantidad: 10,
    precioCosto: 28.0,
    observaciones: 'Reposición de herramientas manuales',
    sequence: 1,
  },
  {
    id: 'seed-compra-002',
    supplierName: 'Suministros del Norte E.I.R.L.',
    productMatch: 'Clavos',
    cantidad: 50,
    precioCosto: 5.0,
    observaciones: 'Compra mensual de ferretería básica',
    sequence: 1,
  },
  {
    id: 'seed-compra-003',
    supplierName: 'Importaciones Trujillo',
    productMatch: 'Pintura látex',
    cantidad: 8,
    precioCosto: 55.0,
    observaciones: 'Ingreso de pinturas para temporada',
    sequence: 1,
  },
  {
    id: 'seed-compra-004',
    supplierName: 'Pinturas y Acabados Perú',
    productMatch: 'Brocha',
    cantidad: 30,
    precioCosto: 7.0,
    observaciones: 'Brochas y accesorios de pintura',
    sequence: 1,
  },
  {
    id: 'seed-compra-005',
    supplierName: 'Electro Materiales SAC',
    productMatch: 'Cable THW',
    cantidad: 80,
    precioCosto: 2.8,
    observaciones: 'Material eléctrico para mostrador',
    sequence: 1,
  },
]

async function getAccessToken() {
  if (!API_KEY) {
    throw new Error('Falta VITE_FIREBASE_API_KEY en .env')
  }

  const response = await fetch(`${AUTH_BASE}/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      returnSecureToken: true,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error?.message ?? 'No se pudo autenticar al administrador para el seed')
  }

  return data.idToken
}

function authHeaders(accessToken) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  }
}

function getStringField(fields, key) {
  return fields?.[key]?.stringValue ?? null
}

function getNumberField(fields, key) {
  if (fields?.[key]?.doubleValue !== undefined) {
    return Number(fields[key].doubleValue)
  }

  if (fields?.[key]?.integerValue !== undefined) {
    return Number(fields[key].integerValue)
  }

  return 0
}

async function listCollection(collectionName, accessToken) {
  const url = `${FIRESTORE_BASE}/${encodeURIComponent(collectionName)}`
  const response = await fetch(url, { headers: authHeaders(accessToken) })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error?.message ?? `No se pudo listar ${collectionName}`)
  }

  return (data.documents ?? []).map((document) => ({
    id: document.name.split('/').pop(),
    fields: document.fields ?? {},
  }))
}

function findSupplierByName(suppliers, supplierName) {
  return suppliers.find((supplier) => getStringField(supplier.fields, 'nombre') === supplierName)
}

function findProductByMatch(products, productMatch) {
  return products.find((product) => {
    const nombre = getStringField(product.fields, 'nombre') ?? ''
    return nombre.toLowerCase().includes(productMatch.toLowerCase())
  })
}

function buildPurchaseFields(purchase, supplier, product) {
  const proveedorNombre = getStringField(supplier.fields, 'nombre')
  const productoId = product.id
  const codigo = getStringField(product.fields, 'codigo')
  const nombre = getStringField(product.fields, 'nombre')
  const subtotal = roundMoney(purchase.cantidad * purchase.precioCosto)
  const numero = buildPurchaseNumber(proveedorNombre, purchase.sequence)
  const createdAt = new Date().toISOString()

  return {
    fields: {
      numero: { stringValue: numero },
      items: {
        arrayValue: {
          values: [
            {
              mapValue: {
                fields: {
                  productoId: { stringValue: productoId },
                  codigo: { stringValue: codigo },
                  nombre: { stringValue: nombre },
                  cantidad: { integerValue: String(purchase.cantidad) },
                  precioUnitario: { doubleValue: purchase.precioCosto },
                  subtotal: { doubleValue: subtotal },
                },
              },
            },
          ],
        },
      },
      subtotal: { doubleValue: subtotal },
      total: { doubleValue: subtotal },
      proveedorId: { stringValue: supplier.id },
      proveedorNombre: { stringValue: proveedorNombre },
      observaciones: { stringValue: purchase.observaciones },
      estado: { stringValue: 'completada' },
      registradoPorId: { stringValue: 'seed-admin' },
      registradoPorNombre: { stringValue: 'Administrador Demo' },
      createdAt: { timestampValue: createdAt },
    },
  }
}

async function upsertPurchase(purchase, supplier, product, accessToken) {
  const body = buildPurchaseFields(purchase, supplier, product)
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('compras')}?documentId=${purchase.id}`

  const response = await fetch(url, {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const data = await response.json()

    if (data.error?.status === 'ALREADY_EXISTS') {
      const patchUrl = `${FIRESTORE_BASE}/compras/${purchase.id}`
      const patchResponse = await fetch(
        `${patchUrl}?updateMask.fieldPaths=numero&updateMask.fieldPaths=items&updateMask.fieldPaths=subtotal&updateMask.fieldPaths=total&updateMask.fieldPaths=proveedorId&updateMask.fieldPaths=proveedorNombre&updateMask.fieldPaths=observaciones&updateMask.fieldPaths=estado&updateMask.fieldPaths=registradoPorId&updateMask.fieldPaths=registradoPorNombre&updateMask.fieldPaths=createdAt`,
        {
          method: 'PATCH',
          headers: authHeaders(accessToken),
          body: JSON.stringify(body),
        },
      )

      if (!patchResponse.ok) {
        const patchData = await patchResponse.json()
        throw new Error(patchData.error?.message ?? `Error actualizando ${purchase.id}`)
      }

      return 'updated'
    }

    throw new Error(data.error?.message ?? `Error en ${purchase.id}`)
  }

  return 'created'
}

async function main() {
  console.log('🛒 Migrando compras demo a Firebase\n')
  console.log(`Proyecto: ${PROJECT_ID}`)
  console.log(`Admin seed: ${ADMIN_EMAIL}\n`)

  const accessToken = await getAccessToken()
  const suppliers = await listCollection('proveedores', accessToken)
  const products = await listCollection('productos', accessToken)

  if (suppliers.length === 0) {
    throw new Error('No hay proveedores. Ejecuta primero: npm run seed:suppliers')
  }

  if (products.length === 0) {
    throw new Error('No hay productos. Ejecuta primero: npm run seed:products')
  }

  let created = 0
  let updated = 0
  let failed = 0

  for (const purchase of PURCHASES) {
    try {
      const supplier = findSupplierByName(suppliers, purchase.supplierName)
      if (!supplier) {
        throw new Error(`Proveedor no encontrado: ${purchase.supplierName}`)
      }

      const product = findProductByMatch(products, purchase.productMatch)
      if (!product) {
        throw new Error(`Producto no encontrado: ${purchase.productMatch}`)
      }

      const status = await upsertPurchase(purchase, supplier, product, accessToken)
      const numero = buildPurchaseNumber(
        getStringField(supplier.fields, 'nombre'),
        purchase.sequence,
      )

      if (status === 'created') created += 1
      if (status === 'updated') updated += 1
      console.log(`  ✓ ${numero} — ${getStringField(product.fields, 'nombre')} (${status})`)
    } catch (error) {
      failed += 1
      console.error(`  ✗ ${purchase.id}: ${error instanceof Error ? error.message : error}`)
    }
  }

  console.log('\n================================================')
  console.log(`✅ Creados: ${created} | Actualizados: ${updated} | Fallidos: ${failed}`)
  console.log('================================================')

  if (failed > 0) {
    process.exit(1)
  }
}

main()
