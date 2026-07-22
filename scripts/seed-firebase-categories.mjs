/**
 * Seed de categorías demo hacia Firestore.
 * Ejecutar: npm run seed:categories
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

function createCategorySlug(nombre) {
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

const CATEGORIES = [
  { nombre: 'Herramientas', descripcion: 'Martillos, llaves, alicates y herramientas manuales' },
  { nombre: 'Ferretería', descripcion: 'Clavos, tornillos, tuercas y accesorios generales' },
  { nombre: 'Pintura', descripcion: 'Pinturas, brochas, rodillos y solventes' },
  { nombre: 'Electricidad', descripcion: 'Cables, tomacorrientes, interruptores y material eléctrico' },
  { nombre: 'Plomería', descripcion: 'Tuberías, codos, llaves de paso y accesorios de agua' },
  { nombre: 'Abrasivos', descripcion: 'Lijas, discos de corte y pulido' },
  { nombre: 'Seguridad', descripcion: 'Candados, cascos, guantes y elementos de protección' },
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

function toFirestoreFields(category) {
  return {
    fields: {
      nombre: { stringValue: category.nombre },
      descripcion: { stringValue: category.descripcion },
      activo: { booleanValue: true },
    },
  }
}

async function seedCategory(category, accessToken) {
  const slug = createCategorySlug(category.nombre)
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('categorias')}?documentId=${slug}`

  const response = await fetch(url, {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(toFirestoreFields(category)),
  })

  if (!response.ok) {
    const data = await response.json()
    if (data.error?.status === 'ALREADY_EXISTS') {
      const patchUrl = `${FIRESTORE_BASE}/categorias/${slug}`
      const patchResponse = await fetch(
        `${patchUrl}?updateMask.fieldPaths=nombre&updateMask.fieldPaths=descripcion&updateMask.fieldPaths=activo`,
        {
          method: 'PATCH',
          headers: authHeaders(accessToken),
          body: JSON.stringify(toFirestoreFields(category)),
        },
      )

      if (!patchResponse.ok) {
        const patchData = await patchResponse.json()
        throw new Error(patchData.error?.message ?? `Error actualizando ${category.nombre}`)
      }

      return 'updated'
    }

    throw new Error(data.error?.message ?? `Error en ${category.nombre}`)
  }

  return 'created'
}

async function main() {
  console.log('🏷️  Migrando categorías demo a Firebase\n')
  console.log(`Proyecto: ${PROJECT_ID}`)
  console.log(`Admin seed: ${ADMIN_EMAIL}\n`)

  const accessToken = await getAccessToken()
  let created = 0
  let updated = 0
  let failed = 0

  for (const category of CATEGORIES) {
    try {
      const status = await seedCategory(category, accessToken)
      if (status === 'created') created += 1
      if (status === 'updated') updated += 1
      console.log(`  ✓ ${category.nombre} (${status})`)
    } catch (error) {
      failed += 1
      console.error(`  ✗ ${category.nombre}: ${error instanceof Error ? error.message : error}`)
    }
  }

  console.log('\n================================================')
  console.log(`✅ Creadas: ${created} | Actualizadas: ${updated} | Fallidas: ${failed}`)
  console.log('================================================')

  if (failed > 0) {
    process.exit(1)
  }
}

main()
