/**
 * Script para crear usuarios en Firebase Auth + perfiles en Firestore.
 * Ejecutar: node scripts/seed-firebase-users.mjs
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

if (!API_KEY || !PROJECT_ID) {
  console.error('❌ Faltan variables VITE_FIREBASE_API_KEY o VITE_FIREBASE_PROJECT_ID en .env')
  process.exit(1)
}

const AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

const USERS = [
  {
    email: 'amamanim@unamad.edu.pe',
    password: 'Admin@Ferreteria2026!',
    nombre: 'Administrador Principal',
    rol: 'admin',
  },
  {
    email: '72308533@continental.edu.pe',
    password: 'Cajero@Ferreteria2026!',
    nombre: 'Operador de Caja',
    rol: 'cajero',
  },
  {
    email: 'anjell.15032003@gmail.com',
    password: 'Almacen@Ferreteria2026!',
    nombre: 'Anjell Gestor de Almacén',
    rol: 'almacen',
  },
]

async function authSignUp(email, password) {
  const response = await fetch(`${AUTH_BASE}/accounts:signUp?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  })

  const data = await response.json()

  if (!response.ok) {
    if (data.error?.message === 'EMAIL_EXISTS') {
      return authSignIn(email, password)
    }
    throw new Error(data.error?.message ?? 'Error en signUp')
  }

  return { uid: data.localId, email: data.email, created: true }
}

async function authSignIn(email, password) {
  const response = await fetch(`${AUTH_BASE}/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error?.message ?? 'Error en signIn')
  }

  return { uid: data.localId, email: data.email, created: false }
}

async function upsertFirestoreProfile(uid, profile) {
  const url = `${FIRESTORE_BASE}/users/${uid}`

  const body = {
    fields: {
      nombre: { stringValue: profile.nombre },
      email: { stringValue: profile.email },
      rol: { stringValue: profile.rol },
      activo: { booleanValue: true },
    },
  }

  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.error?.message ?? 'Error al guardar perfil en Firestore')
  }

  return true
}

async function seedUser(user) {
  console.log(`\n→ Procesando: ${user.email} (${user.rol})`)

  const authResult = await authSignUp(user.email, user.password)
  const status = authResult.created ? 'creado en Auth' : 'ya existía en Auth'

  console.log(`  ✓ Usuario ${status} — UID: ${authResult.uid}`)

  await upsertFirestoreProfile(authResult.uid, {
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
  })

  console.log(`  ✓ Perfil Firestore actualizado`)

  return {
    email: user.email,
    password: user.password,
    rol: user.rol,
    nombre: user.nombre,
    uid: authResult.uid,
  }
}

async function main() {
  console.log('🔥 Seed Firebase — proyecto-ferreteria-a9ee7')
  console.log('================================================')

  const results = []

  for (const user of USERS) {
    try {
      const result = await seedUser(user)
      results.push(result)
    } catch (error) {
      console.error(`  ✗ Error: ${error instanceof Error ? error.message : error}`)
      results.push({ email: user.email, error: true })
    }
  }

  console.log('\n================================================')
  console.log('📋 RESUMEN DE CREDENCIALES')
  console.log('================================================\n')

  for (const r of results) {
    if (r.error) {
      console.log(`❌ ${r.email} — FALLÓ\n`)
      continue
    }
    console.log(`Rol: ${r.rol.toUpperCase()}`)
    console.log(`Nombre: ${r.nombre}`)
    console.log(`Email: ${r.email}`)
    console.log(`Contraseña: ${r.password}`)
    console.log(`UID: ${r.uid}`)
    console.log('')
  }

  const failed = results.filter((r) => r.error).length
  if (failed > 0) {
    process.exit(1)
  }

  console.log('✅ Todos los usuarios configurados correctamente.')
}

main()
