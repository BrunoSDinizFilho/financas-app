import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { NAV_ITEMS, NEW_EXPENSE_PATH } from './nav'

/** Barra inferior no celular: 3 seções + botão central de nova despesa. */
export function BottomNav() {
  const [first, ...rest] = NAV_ITEMS
  const item = ({ to, label, icon: Icon, end }: (typeof NAV_ITEMS)[number]) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium text-muted-foreground transition-colors',
          isActive && 'text-primary',
        )
      }
    >
      <Icon className="size-5" aria-hidden />
      {label}
    </NavLink>
  )
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {item(first)}
      <div className="flex flex-1 items-center justify-center">
        <Link
          to={NEW_EXPENSE_PATH}
          aria-label="Nova despesa"
          className="-mt-5 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <Plus className="size-6" aria-hidden />
        </Link>
      </div>
      {rest.map(item)}
    </nav>
  )
}
