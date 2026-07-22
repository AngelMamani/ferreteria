/**
 * Seed de productos demo con código automático (categoría + nombre).
 * Reemplaza todos los productos existentes para evitar duplicados.
 * Ejecutar: npm run seed:products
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

function buildProductCodePrefix(categoria, nombre) {
  const categoryPart = normalizeCodeSegment(categoria, 4)
  const words = nombre.trim().split(/\s+/).filter((word) => word.length > 1)
  const nameSource = words[0] ?? nombre
  const namePart = normalizeCodeSegment(nameSource, 4)
  return `${categoryPart}-${namePart}`
}

function generateRandomCodeSuffix() {
  return Math.floor(Math.random() * 900) + 100
}

function buildProductCode(categoria, nombre, suffix) {
  return `${buildProductCodePrefix(categoria, nombre)}-${String(suffix).padStart(3, '0')}`
}

const env = loadEnv()
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID
const ADMIN_EMAIL = env.SEED_ADMIN_EMAIL ?? 'amamanim@unamad.edu.pe'
const ADMIN_PASSWORD = env.SEED_ADMIN_PASSWORD ?? 'Admin@Ferreteria2026!'
const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

const PRODUCTS = [
  { nombre: 'Martillo de uña 16 oz', precioVenta: 45.0, precioCosto: 28.0, stock: 30, unidadMedida: 'unidad', categoria: 'Herramientas' },
  { nombre: 'Clavos 2 pulgadas (kg)', precioVenta: 8.5, precioCosto: 5.0, stock: 100, unidadMedida: 'kg', categoria: 'Ferretería' },
  { nombre: 'Tornillo autorroscante 1"', precioVenta: 0.5, precioCosto: 0.2, stock: 500, unidadMedida: 'unidad', categoria: 'Ferretería' },
  { nombre: 'Pintura látex blanco 1 gal', precioVenta: 85.0, precioCosto: 55.0, stock: 20, unidadMedida: 'galón', categoria: 'Pintura' },
  { nombre: 'Brocha 4 pulgadas', precioVenta: 12.0, precioCosto: 7.0, stock: 45, unidadMedida: 'unidad', categoria: 'Pintura' },
  { nombre: 'Cinta métrica 5m', precioVenta: 18.0, precioCosto: 10.0, stock: 25, unidadMedida: 'unidad', categoria: 'Herramientas' },
  { nombre: 'Alicate universal 8"', precioVenta: 32.0, precioCosto: 18.0, stock: 15, unidadMedida: 'unidad', categoria: 'Herramientas' },
  { nombre: 'Llave ajustable 10"', precioVenta: 38.0, precioCosto: 22.0, stock: 18, unidadMedida: 'unidad', categoria: 'Herramientas' },
  { nombre: 'Cable THW 2.5mm (metro)', precioVenta: 4.5, precioCosto: 2.8, stock: 200, unidadMedida: 'metro', categoria: 'Electricidad' },
  { nombre: 'Tomacorriente doble', precioVenta: 9.0, precioCosto: 5.5, stock: 60, unidadMedida: 'unidad', categoria: 'Electricidad' },
  { nombre: 'Tubería PVC 1/2" (3m)', precioVenta: 15.0, precioCosto: 9.0, stock: 40, unidadMedida: 'unidad', categoria: 'Plomería' },
  { nombre: 'Codo PVC 1/2"', precioVenta: 2.5, precioCosto: 1.2, stock: 80, unidadMedida: 'unidad', categoria: 'Plomería' },
  { nombre: 'Lija de agua #220', precioVenta: 3.0, precioCosto: 1.5, stock: 120, unidadMedida: 'unidad', categoria: 'Abrasivos' },
  { nombre: 'Disco de corte 4 1/2"', precioVenta: 6.0, precioCosto: 3.5, stock: 50, unidadMedida: 'unidad', categoria: 'Abrasivos' },
  { nombre: 'Candado de seguridad 40mm', precioVenta: 22.0, precioCosto: 12.0, stock: 35, unidadMedida: 'unidad', categoria: 'Seguridad' },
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

async function listProductDocuments(accessToken) {
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('productos')}`
  const response = await fetch(url, { headers: authHeaders(accessToken) })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error?.message ?? 'No se pudo listar productos existentes')
  }

  return (data.documents ?? []).map((doc) => doc.name.split('/').pop())
}

async function deleteProductDocument(documentId, accessToken) {
  const url = `${FIRESTORE_BASE}/productos/${encodeURIComponent(documentId)}`
  const response = await fetch(url, {
    method: 'DELETE',
    headers: authHeaders(accessToken),
  })

  if (!response.ok && response.status !== 404) {
    const data = await response.json()
    throw new Error(data.error?.message ?? `No se pudo eliminar ${documentId}`)
  }
}

function toFirestoreFields(product) {
  return {
    fields: {
      codigo: { stringValue: product.codigo },
      nombre: { stringValue: product.nombre },
      precioVenta: { doubleValue: product.precioVenta },
      precioCosto: { doubleValue: product.precioCosto },
      stock: { integerValue: String(product.stock) },
      stockMinimo: { integerValue: '5' },
      unidadMedida: { stringValue: product.unidadMedida },
      categoria: { stringValue: product.categoria },
      activo: { booleanValue: true },
    },
  }
}

async function upsertProduct(product, accessToken) {
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('productos')}?documentId=${encodeURIComponent(product.codigo)}`

  const response = await fetch(url, {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(toFirestoreFields(product)),
  })

  if (!response.ok) {
    const data = await response.json()
    if (data.error?.status === 'ALREADY_EXISTS') {
      const patchUrl = `${FIRESTORE_BASE}/productos/${encodeURIComponent(product.codigo)}`
      const patchResponse = await fetch(
        `${patchUrl}?updateMask.fieldPaths=codigo&updateMask.fieldPaths=nombre&updateMask.fieldPaths=precioVenta&updateMask.fieldPaths=precioCosto&updateMask.fieldPaths=stock&updateMask.fieldPaths=stockMinimo&updateMask.fieldPaths=unidadMedida&updateMask.fieldPaths=categoria&updateMask.fieldPaths=activo`,
        {
          method: 'PATCH',
          headers: authHeaders(accessToken),
          body: JSON.stringify(toFirestoreFields(product)),
        },
      )

      if (!patchResponse.ok) {
        const patchData = await patchResponse.json()
        throw new Error(patchData.error?.message ?? `Error actualizando ${product.codigo}`)
      }

      return 'updated'
    }

    throw new Error(data.error?.message ?? `Error en ${product.codigo}`)
  }

  return 'created'
}

function assignProductCodes(products) {
  const usedCodes = new Set()

  return products.map((product) => {
    let codigo

    do {
      codigo = buildProductCode(product.categoria, product.nombre, generateRandomCodeSuffix())
    } while (usedCodes.has(codigo))

    usedCodes.add(codigo)

    return {
      ...product,
      codigo,
    }
  })
}

async function main() {
  console.log('📦 Migrando productos demo a Firebase\n')
  console.log(`Proyecto: ${PROJECT_ID}`)
  console.log(`Admin seed: ${ADMIN_EMAIL}\n`)

  const accessToken = await getAccessToken()
  const existingIds = await listProductDocuments(accessToken)

  console.log(`🗑️  Eliminando ${existingIds.length} producto(s) existente(s)...`)
  for (const documentId of existingIds) {
    await deleteProductDocument(documentId, accessToken)
    console.log(`  - eliminado: ${documentId}`)
  }

  const productsWithCodes = assignProductCodes(PRODUCTS)
  let created = 0
  let updated = 0
  let failed = 0

  console.log('\n📥 Insertando productos con código automático...\n')

  for (const product of productsWithCodes) {
    try {
      const status = await upsertProduct(product, accessToken)
      if (status === 'created') created += 1
      if (status === 'updated') updated += 1
      console.log(`  ✓ ${product.codigo} — ${product.nombre} (${status})`)
    } catch (error) {
      failed += 1
      console.error(`  ✗ ${product.nombre}: ${error instanceof Error ? error.message : error}`)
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
