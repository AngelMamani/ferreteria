/**
 * Seed de 20 ventas demo del día actual con número aleatorio (V-XXXXXX).
 * Ejecutar: npm run seed:sales
 */

import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

const SALES_COUNT = 20
const PAYMENT_METHODS = ['efectivo', 'yape']
const VENDEDORES = [
  { id: 'seed-cajero', nombre: 'Cajero Demo' },
  { id: 'seed-vendedor', nombre: 'Vendedor Demo' },
  { id: 'seed-admin', nombre: 'Administrador Demo' },
]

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

function roundMoney(value) {
  return Math.round(value * 100) / 100
}

function generateRandomSaleNumber() {
  const random = Math.floor(100000 + Math.random() * 900000)
  return `V-${random}`
}

function generateUniqueSaleNumber(usedNumbers) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const numero = generateRandomSaleNumber()
    if (!usedNumbers.has(numero)) {
      usedNumbers.add(numero)
      return numero
    }
  }

  throw new Error('No se pudo generar un número de venta único')
}

function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)]
}

function pickRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle(array) {
  const copy = [...array]

  for (let index = copy.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
  }

  return copy
}

function buildTodayTimestamp(minutesFromStart) {
  const now = new Date()
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0, 0)
  base.setMinutes(base.getMinutes() + minutesFromStart)
  return base.toISOString()
}

const env = loadEnv()
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID
const ADMIN_EMAIL = env.SEED_ADMIN_EMAIL ?? 'amamanim@unamad.edu.pe'
const ADMIN_PASSWORD = env.SEED_ADMIN_PASSWORD ?? 'Admin@Ferreteria2026!'
const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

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

function getBooleanField(fields, key) {
  return fields?.[key]?.booleanValue ?? false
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

function mapProduct(document) {
  return {
    id: document.id,
    codigo: getStringField(document.fields, 'codigo'),
    nombre: getStringField(document.fields, 'nombre'),
    precioVenta: getNumberField(document.fields, 'precioVenta'),
    activo: getBooleanField(document.fields, 'activo'),
  }
}

function mapClient(document) {
  return {
    id: document.id,
    nombreCompleto: getStringField(document.fields, 'nombreCompleto'),
    dni: getStringField(document.fields, 'dni'),
    activo: getBooleanField(document.fields, 'activo'),
  }
}

function buildSaleItems(products) {
  const itemCount = pickRandomInt(1, 3)
  const selectedProducts = shuffle(products).slice(0, itemCount)

  return selectedProducts.map((product) => {
    const cantidad = pickRandomInt(1, 4)
    const precioUnitario = product.precioVenta
    const subtotal = roundMoney(cantidad * precioUnitario)

    return {
      productoId: product.id,
      codigo: product.codigo,
      nombre: product.nombre,
      cantidad,
      precioUnitario,
      subtotal,
    }
  })
}

function buildSaleFields(sale) {
  const subtotal = roundMoney(sale.items.reduce((sum, item) => sum + item.subtotal, 0))
  const descuento = sale.descuento
  const total = roundMoney(Math.max(0, subtotal - descuento))

  const fields = {
    numero: { stringValue: sale.numero },
    items: {
      arrayValue: {
        values: sale.items.map((item) => ({
          mapValue: {
            fields: {
              productoId: { stringValue: item.productoId },
              codigo: { stringValue: item.codigo },
              nombre: { stringValue: item.nombre },
              cantidad: { integerValue: String(item.cantidad) },
              precioUnitario: { doubleValue: item.precioUnitario },
              subtotal: { doubleValue: item.subtotal },
            },
          },
        })),
      },
    },
    subtotal: { doubleValue: subtotal },
    descuento: { doubleValue: descuento },
    igv: { doubleValue: 0 },
    total: { doubleValue: total },
    metodoPago: { stringValue: sale.metodoPago },
    estado: { stringValue: 'completada' },
    vendedorId: { stringValue: sale.vendedor.id },
    vendedorNombre: { stringValue: sale.vendedor.nombre },
    createdAt: { timestampValue: sale.createdAt },
  }

  if (sale.cliente) {
    fields.clienteId = { stringValue: sale.cliente.id }
    fields.clienteNombre = { stringValue: sale.cliente.nombreCompleto }
    fields.clienteDni = { stringValue: sale.cliente.dni }
  } else {
    fields.clienteId = { nullValue: null }
    fields.clienteNombre = { nullValue: null }
    fields.clienteDni = { nullValue: null }
  }

  return { fields }
}

async function upsertSale(sale, accessToken) {
  const body = buildSaleFields(sale)
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('ventas')}?documentId=${sale.id}`

  const response = await fetch(url, {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const data = await response.json()

    if (data.error?.status === 'ALREADY_EXISTS') {
      const patchUrl = `${FIRESTORE_BASE}/ventas/${sale.id}`
      const patchResponse = await fetch(
        `${patchUrl}?updateMask.fieldPaths=numero&updateMask.fieldPaths=items&updateMask.fieldPaths=subtotal&updateMask.fieldPaths=descuento&updateMask.fieldPaths=igv&updateMask.fieldPaths=total&updateMask.fieldPaths=metodoPago&updateMask.fieldPaths=estado&updateMask.fieldPaths=vendedorId&updateMask.fieldPaths=vendedorNombre&updateMask.fieldPaths=clienteId&updateMask.fieldPaths=clienteNombre&updateMask.fieldPaths=clienteDni&updateMask.fieldPaths=createdAt`,
        {
          method: 'PATCH',
          headers: authHeaders(accessToken),
          body: JSON.stringify(body),
        },
      )

      if (!patchResponse.ok) {
        const patchData = await patchResponse.json()
        throw new Error(patchData.error?.message ?? `Error actualizando ${sale.id}`)
      }

      return 'updated'
    }

    throw new Error(data.error?.message ?? `Error en ${sale.id}`)
  }

  return 'created'
}

function buildDemoSales(products, clients, existingNumbers) {
  const activeProducts = products.filter((product) => product.activo && product.precioVenta > 0)
  const activeClients = clients.filter((client) => client.activo)
  const usedNumbers = new Set(existingNumbers)
  const sales = []

  if (activeProducts.length === 0) {
    throw new Error('No hay productos activos para generar ventas demo')
  }

  for (let index = 0; index < SALES_COUNT; index++) {
    const items = buildSaleItems(activeProducts)
    const subtotal = roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0))
    const hasDiscount = index % 5 === 0
    const descuento = hasDiscount ? roundMoney(Math.min(subtotal * 0.05, 5)) : 0
    const useClient = activeClients.length > 0 && index % 3 === 0

    sales.push({
      id: `seed-venta-${String(index + 1).padStart(3, '0')}`,
      numero: generateUniqueSaleNumber(usedNumbers),
      items,
      descuento,
      metodoPago: pickRandom(PAYMENT_METHODS),
      vendedor: pickRandom(VENDEDORES),
      cliente: useClient ? pickRandom(activeClients) : null,
      createdAt: buildTodayTimestamp(index * 35),
    })
  }

  return sales
}

async function main() {
  console.log('🧾 Migrando 20 ventas demo a Firebase\n')
  console.log(`Proyecto: ${PROJECT_ID}`)
  console.log(`Admin seed: ${ADMIN_EMAIL}`)
  console.log(`Fecha: ${new Date().toLocaleDateString('es-PE')}\n`)

  const accessToken = await getAccessToken()
  const [productDocs, clientDocs, existingSales] = await Promise.all([
    listCollection('productos', accessToken),
    listCollection('clientes', accessToken),
    listCollection('ventas', accessToken),
  ])

  const products = productDocs.map(mapProduct)
  const clients = clientDocs.map(mapClient)
  const existingNumbers = existingSales
    .map((sale) => getStringField(sale.fields, 'numero'))
    .filter(Boolean)

  const sales = buildDemoSales(products, clients, existingNumbers)

  let created = 0
  let updated = 0
  let failed = 0

  for (const sale of sales) {
    try {
      const status = await upsertSale(sale, accessToken)
      if (status === 'created') created += 1
      if (status === 'updated') updated += 1

      const clientLabel = sale.cliente ? ` · ${sale.cliente.nombreCompleto}` : ''
      console.log(`  ✓ ${sale.numero} — S/ ${roundMoney(sale.items.reduce((s, i) => s + i.subtotal, 0) - sale.descuento).toFixed(2)}${clientLabel} (${status})`)
    } catch (error) {
      failed += 1
      console.error(`  ✗ ${sale.id}: ${error instanceof Error ? error.message : error}`)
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
