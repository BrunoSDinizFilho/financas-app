import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageLoader } from '@/components/feedback/FullPageLoader'
import { useAuth } from './useAuth'

/** Só renderiza as rotas filhas com sessão ativa; senão manda para /login. */
export function ProtectedRoute() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}

/** Rotas públicas (login): quem já está logado vai direto para o app. */
export function PublicOnlyRoute() {
  const { session, loading, recovering } = useAuth()
  if (loading) return <FullPageLoader />
  if (session && !recovering) return <Navigate to="/" replace />
  return <Outlet />
}
