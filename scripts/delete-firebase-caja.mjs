/**
 * Elimina las colecciones caja y caja_movimientos de Firestore.
 * Ejecutar: npm run delete:caja
 */

import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

const COLLECTIONS = ['caja', 'caja_movimientos']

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

const env = loadEnv()
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID
const ADMIN_EMAIL = env.SEED_ADMIN_EMAIL ?? 'amamanim@unamad.edu.pe'
const ADMIN_PASSWORD = env.SEED_ADMIN_PASSWORD ?? 'Admin@Ferreteria2026!'
const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

async function getAccessToken() {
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
    throw new Error(data.error?.message ?? 'No se pudo autenticar al administrador')
  }

  return data.idToken
}

function authHeaders(accessToken) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  }
}

async function listDocuments(collectionName, accessToken) {
  const documents = []
  let pageToken = null

  do {
    const url = new URL(`${FIRESTORE_BASE}/${encodeURIComponent(collectionName)}`)
    url.searchParams.set('pageSize', '300')
    if (pageToken) url.searchParams.set('pageToken', pageToken)

    const response = await fetch(url, {
      headers: authHeaders(accessToken),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error?.message ?? `Error listando ${collectionName}`)
    }

    if (Array.isArray(data.documents)) {
      documents.push(...data.documents)
    }

    pageToken = data.nextPageToken ?? null
  } while (pageToken)

  return documents
}

async function deleteDocument(documentName, accessToken) {
  const response = await fetch(`https://firestore.googleapis.com/v1/${documentName}`, {
    method: 'DELETE',
    headers: authHeaders(accessToken),
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.error?.message ?? `Error eliminando ${documentName}`)
  }
}

async function deleteCollection(collectionName, accessToken) {
  const documents = await listDocuments(collectionName, accessToken)

  for (const document of documents) {
    await deleteDocument(document.name, accessToken)
  }

  return documents.length
}

async function main() {
  console.log('🗑️  Eliminando módulo Caja de Firebase\n')
  console.log(`Proyecto: ${PROJECT_ID}`)
  console.log(`Admin: ${ADMIN_EMAIL}\n`)

  const accessToken = await getAccessToken()
  let totalDeleted = 0

  for (const collectionName of COLLECTIONS) {
    try {
      const deletedCount = await deleteCollection(collectionName, accessToken)
      totalDeleted += deletedCount
      console.log(`  ✓ ${collectionName}: ${deletedCount} documento(s) eliminado(s)`)
    } catch (error) {
      console.error(
        `  ✗ ${collectionName}: ${error instanceof Error ? error.message : error}`,
      )
      process.exit(1)
    }
  }

  console.log('\n================================================')
  console.log(`✅ Total eliminado: ${totalDeleted} documento(s)`)
  console.log('================================================')
  console.log('\nRecuerda desplegar las reglas actualizadas:')
  console.log('firebase deploy --only firestore:rules')
}

main()
