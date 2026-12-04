import { LayoutDashboard, Receipt, Tags, type LucideIcon } from 'lucide-react'

export type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Início', icon: LayoutDashboard, end: true },
  { to: '/despesas', label: 'Despesas', icon: Receipt },
  { to: '/categorias', label: 'Categorias', icon: Tags },
]

/** Abre o formulário de nova despesa a partir de qualquer tela. */
export const NEW_EXPENSE_PATH = '/despesas?nova=1'
