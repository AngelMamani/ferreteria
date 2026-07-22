/**
 * Seed de proveedores demo para el módulo de Compras.
 * Ejecutar: npm run seed:suppliers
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

function createSupplierSlug(nombre) {
  return nombre
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

const env = loadEnv()
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID
const ADMIN_EMAIL = env.SEED_ADMIN_EMAIL ?? 'amamanim@unamad.edu.pe'
const ADMIN_PASSWORD = env.SEED_ADMIN_PASSWORD ?? 'Admin@Ferreteria2026!'
const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

const SUPPLIERS = [
  {
    nombre: 'Distribuidora FerreMax S.A.C.',
    ruc: '20123456789',
    telefono: '984111222',
    email: 'ventas@ferremax.pe',
  },
  {
    nombre: 'Suministros del Norte E.I.R.L.',
    ruc: '20987654321',
    telefono: '942333444',
    email: 'compras@suminort.pe',
  },
  {
    nombre: 'Importaciones Trujillo',
    ruc: '20456789123',
    telefono: '978555666',
    email: 'pedidos@importrujillo.pe',
  },
  {
    nombre: 'Pinturas y Acabados Perú',
    ruc: '20555666777',
    telefono: '931777888',
    email: 'contacto@pintperu.pe',
  },
  {
    nombre: 'Electro Materiales SAC',
    ruc: '20666777888',
    telefono: '956888999',
    email: 'ventas@electromateriales.pe',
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

function toFirestoreFields(supplier) {
  return {
    fields: {
      nombre: { stringValue: supplier.nombre },
      ruc: { stringValue: supplier.ruc },
      telefono: { stringValue: supplier.telefono },
      email: { stringValue: supplier.email },
      activo: { booleanValue: true },
    },
  }
}

async function seedSupplier(supplier, accessToken) {
  const slug = createSupplierSlug(supplier.nombre)
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('proveedores')}?documentId=${slug}`

  const response = await fetch(url, {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(toFirestoreFields(supplier)),
  })

  if (!response.ok) {
    const data = await response.json()
    if (data.error?.status === 'ALREADY_EXISTS') {
      const patchUrl = `${FIRESTORE_BASE}/proveedores/${slug}`
      const patchResponse = await fetch(
        `${patchUrl}?updateMask.fieldPaths=nombre&updateMask.fieldPaths=ruc&updateMask.fieldPaths=telefono&updateMask.fieldPaths=email&updateMask.fieldPaths=activo`,
        {
          method: 'PATCH',
          headers: authHeaders(accessToken),
          body: JSON.stringify(toFirestoreFields(supplier)),
        },
      )

      if (!patchResponse.ok) {
        throw new Error(`Error actualizando ${supplier.nombre}`)
      }

      return 'updated'
    }

    throw new Error(data.error?.message ?? `Error en ${supplier.nombre}`)
  }

  return 'created'
}

async function main() {
  console.log('🚚 Migrando proveedores demo a Firebase\n')

  const accessToken = await getAccessToken()
  let created = 0
  let updated = 0
  let failed = 0

  for (const supplier of SUPPLIERS) {
    try {
      const status = await seedSupplier(supplier, accessToken)
      if (status === 'created') created += 1
      if (status === 'updated') updated += 1
      console.log(`  ✓ ${supplier.nombre} (${status})`)
    } catch (error) {
      failed += 1
      console.error(`  ✗ ${supplier.nombre}: ${error instanceof Error ? error.message : error}`)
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
