# ESTOY FIERRO · Panel Admin

Sistema administrativo para ferretería: inventario, ventas, compras, reportes y usuarios.

**Stack:** React 19 · TypeScript · Vite · Tailwind · Firebase (Auth + Firestore)

## Desarrollo local

```bash
npm install
cp .env.example .env
# Completar variables VITE_FIREBASE_* en .env
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

## Despliegue en Vercel

### 1. Subir el repositorio

Conecta el repo en [vercel.com](https://vercel.com) → **Add New Project** → importa `ferreteria`.

Vercel detecta Vite automáticamente (`vercel.json` incluido).

| Setting | Valor |
|---------|--------|
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

### 2. Variables de entorno en Vercel

En **Project → Settings → Environment Variables**, agrega (Production, Preview y Development):

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Usa los mismos valores de tu `.env` local.

### 3. Firebase — dominios autorizados

Firebase Console → **Authentication** → **Settings** → **Authorized domains**:

1. Agrega `tu-proyecto.vercel.app`
2. Si usas dominio propio, agrégalo también

Sin esto el login fallará en producción.

### 4. Firestore rules

Publica las reglas desde `firestore.rules` (incluye `configuracion`):

```bash
firebase deploy --only firestore:rules
```

O pega las reglas manualmente en Firebase Console.

### 5. Deploy

```bash
npx vercel
# o push a main si el repo está conectado a Vercel (deploy automático)
```

## Seeds (opcional, local)

```bash
npm run seed:users
npm run seed:categories
npm run seed:products
```
