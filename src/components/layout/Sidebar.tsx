import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Brand } from './Brand'
import { NAV_ITEMS, NEW_EXPENSE_PATH } from './nav'
import { UserMenu } from './UserMenu'

/** Menu lateral fixo (a partir de md). */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar md:flex">
      <div className="flex h-16 items-center px-5">
        <Brand />
      </div>
      <div className="px-3 pb-4">
        <Button asChild className="w-full">
          <Link to={NEW_EXPENSE_PATH}>
            <Plus aria-hidden /> Nova despesa
          </Link>
        </Button>
      </div>
      <nav aria-label="Principal" className="flex flex-1 flex-col gap-1 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent',
                isActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
              )
            }
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <UserMenu layout="sidebar" />
      </div>
    </aside>
  )
}
