import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@presentation/providers/AuthProvider.tsx'
import { ProtectedRoute } from '@presentation/routes/ProtectedRoute.tsx'
import { AdminLayout } from '@presentation/components/layout/AdminLayout.tsx'
import { LoginPage } from '@presentation/pages/auth/LoginPage.tsx'
import { DashboardPage } from '@presentation/pages/dashboard/DashboardPage.tsx'
import { VentasPage } from '@presentation/pages/ventas/VentasPage.tsx'
import { RegistroVentasPage } from '@presentation/pages/ventas/RegistroVentasPage.tsx'
import { InventarioPage } from '@presentation/pages/inventario/InventarioPage.tsx'
import { CategoriasPage } from '@presentation/pages/categorias/CategoriasPage.tsx'
import { ClientesPage } from '@presentation/pages/clientes/ClientesPage.tsx'
import { ProveedoresPage } from '@presentation/pages/proveedores/ProveedoresPage.tsx'
import { ComprasPage } from '@presentation/pages/compras/ComprasPage.tsx'
import { ReportesPage } from '@presentation/pages/reportes/ReportesPage.tsx'
import { UsuariosPage } from '@presentation/pages/usuarios/UsuariosPage.tsx'
import { ConfiguracionPage } from '@presentation/pages/configuracion/ConfiguracionPage.tsx'
import { ROUTES } from '@shared/constants/security.constants.ts'
import { useAuthStore } from '@presentation/store/authStore.ts'

function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const isLoading = useAuthStore((s) => s.isLoading)

  if (isLoading) return null

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return <>{children}</>
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path={ROUTES.LOGIN}
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route
              path="ventas"
              element={
                <ProtectedRoute permission="ventas:read">
                  <VentasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="registro-ventas"
              element={
                <ProtectedRoute permission="ventas:read">
                  <RegistroVentasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="categorias"
              element={
                <ProtectedRoute permission="inventario:read">
                  <CategoriasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="inventario"
              element={
                <ProtectedRoute permission="inventario:read">
                  <InventarioPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="clientes"
              element={
                <ProtectedRoute permission="clientes:read">
                  <ClientesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="proveedores"
              element={
                <ProtectedRoute permission="proveedores:read">
                  <ProveedoresPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="compras"
              element={
                <ProtectedRoute permission="compras:read">
                  <ComprasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="reportes"
              element={
                <ProtectedRoute permission="reportes:read">
                  <ReportesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="usuarios"
              element={
                <ProtectedRoute permission="usuarios:read">
                  <UsuariosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="configuracion"
              element={
                <ProtectedRoute permission="configuracion:read">
                  <ConfiguracionPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
