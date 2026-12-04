import { Outlet } from 'react-router'
import { Brand } from './Brand'
import { UserMenu } from './UserMenu'

/**
 * Layout das rotas logadas. Na Etapa 3 ganha o menu lateral (desktop)
 * e a barra de navegação inferior (celular).
 */
export function AppLayout() {
  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <Brand />
          <UserMenu />
        </div>
      </header>
      <Outlet />
    </div>
  )
}
