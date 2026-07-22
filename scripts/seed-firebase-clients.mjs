/**
 * Seed de clientes demo (caseros frecuentes).
 * Ejecutar: npm run seed:clients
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

const env = loadEnv()
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID
const ADMIN_EMAIL = env.SEED_ADMIN_EMAIL ?? 'amamanim@unamad.edu.pe'
const ADMIN_PASSWORD = env.SEED_ADMIN_PASSWORD ?? 'Admin@Ferreteria2026!'
const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

const CLIENTS = [
  {
    nombreCompleto: 'Juan Carlos Mendoza López',
    dni: '72345678',
    telefono: '984111001',
  },
  {
    nombreCompleto: 'María Elena Ríos Vega',
    dni: '45678901',
    telefono: '942222003',
  },
  {
    nombreCompleto: 'Pedro Antonio Quispe Huamán',
    dni: '78901234',
    telefono: null,
  },
  {
    nombreCompleto: 'Rosa Isabel Castillo Torres',
    dni: '61234567',
    telefono: '978333004',
  },
  {
    nombreCompleto: 'Luis Alberto Fernández Díaz',
    dni: '34567890',
    telefono: '956444005',
  },
  {
    nombreCompleto: 'Ana Lucía Vargas Salazar',
    dni: '56789012',
    telefono: null,
  },
  {
    nombreCompleto: 'Carlos Enrique Paredes Ruiz',
    dni: '89012345',
    telefono: '931555006',
  },
  {
    nombreCompleto: 'Lucía Mercedes Ortiz Campos',
    dni: '23456789',
    telefono: '967666007',
  },
  {
    nombreCompleto: 'Jorge Luis Ramírez Soto',
    dni: '67890123',
    telefono: null,
  },
  {
    nombreCompleto: 'Patricia Roxana Delgado Mejía',
    dni: '90123456',
    telefono: '945777008',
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

function toFirestoreFields(client) {
  const fields = {
    nombreCompleto: { stringValue: client.nombreCompleto },
    dni: { stringValue: client.dni },
    activo: { booleanValue: true },
  }

  if (client.telefono) {
    fields.telefono = { stringValue: client.telefono }
  } else {
    fields.telefono = { nullValue: null }
  }

  return { fields }
}

async function seedClient(client, accessToken) {
  const url = `${FIRESTORE_BASE}/${encodeURIComponent('clientes')}?documentId=${client.dni}`

  const response = await fetch(url, {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(toFirestoreFields(client)),
  })

  if (!response.ok) {
    const data = await response.json()

    if (data.error?.status === 'ALREADY_EXISTS') {
      const patchUrl = `${FIRESTORE_BASE}/clientes/${client.dni}`
      const patchResponse = await fetch(
        `${patchUrl}?updateMask.fieldPaths=nombreCompleto&updateMask.fieldPaths=dni&updateMask.fieldPaths=telefono&updateMask.fieldPaths=activo`,
        {
          method: 'PATCH',
          headers: authHeaders(accessToken),
          body: JSON.stringify(toFirestoreFields(client)),
        },
      )

      if (!patchResponse.ok) {
        throw new Error(`Error actualizando ${client.nombreCompleto}`)
      }

      return 'updated'
    }

    throw new Error(data.error?.message ?? `Error en ${client.nombreCompleto}`)
  }

  return 'created'
}

async function main() {
  console.log('👥 Migrando clientes demo a Firebase\n')

  const accessToken = await getAccessToken()
  let created = 0
  let updated = 0
  let failed = 0

  for (const client of CLIENTS) {
    try {
      const status = await seedClient(client, accessToken)
      if (status === 'created') created += 1
      if (status === 'updated') updated += 1
      console.log(`  ✓ ${client.dni} — ${client.nombreCompleto} (${status})`)
    } catch (error) {
      failed += 1
      console.error(`  ✗ ${client.nombreCompleto}: ${error instanceof Error ? error.message : error}`)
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
