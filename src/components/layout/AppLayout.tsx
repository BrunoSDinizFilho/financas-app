import { Outlet } from 'react-router'
import { BottomNav } from './BottomNav'
import { Brand } from './Brand'
import { Sidebar } from './Sidebar'
import { UserMenu } from './UserMenu'

/** Layout das rotas logadas: menu lateral no desktop, barra inferior no celular. */
export function AppLayout() {
  return (
    <div className="min-h-svh">
      <Sidebar />
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card/90 px-4 backdrop-blur md:hidden">
        <Brand />
        <UserMenu />
      </header>
      <main className="pb-24 md:pb-10 md:pl-60">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
