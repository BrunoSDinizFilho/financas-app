import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MonthSwitcher } from '@/components/layout/MonthSwitcher'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { useCategories } from '@/features/categories/hooks'
import { EXPENSE_TYPES, PAYMENT_METHODS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { useExpenseFilters } from '../useExpenseFilters'

type Props = { state: ReturnType<typeof useExpenseFilters> }

const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Mais recentes' },
  { value: 'date_asc', label: 'Mais antigas' },
  { value: 'amount_desc', label: 'Maior valor' },
  { value: 'amount_asc', label: 'Menor valor' },
]

export function ExpenseFiltersBar({ state }: Props) {
  const { ui, activeCount } = state
  const categories = useCategories()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState(ui.search)

  // Busca com debounce de 300 ms para não consultar a cada tecla
  useEffect(() => {
    if (search === ui.search) return
    const t = setTimeout(() => state.setSearch(search), 300)
    return () => clearTimeout(t)
  }, [search, ui.search, state])

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <MonthSwitcher month={ui.month} onChange={state.setMonth} />
        <div className="relative min-w-0 flex-1 basis-48">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label="Buscar pela descrição"
            placeholder="Buscar descrição…"
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="md:hidden" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <SlidersHorizontal aria-hidden /> Filtros
          {activeCount > 0 && <Badge className="ml-0.5 px-1.5">{activeCount}</Badge>}
        </Button>
      </div>

      <div className={cn('grid grid-cols-2 gap-2 md:grid md:grid-cols-[repeat(4,minmax(0,1fr))_auto]', !open && 'hidden')}>
        <NativeSelect aria-label="Categoria" value={ui.categoryId} onChange={(e) => state.setCategory(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Forma de pagamento" value={ui.paymentMethod} onChange={(e) => state.setPaymentMethod(e.target.value)}>
          <option value="">Todos os pagamentos</option>
          {PAYMENT_METHODS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Tipo" value={ui.expenseType} onChange={(e) => state.setExpenseType(e.target.value)}>
          <option value="">Fixas e variáveis</option>
          {EXPENSE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Ordenar" value={ui.sort} onChange={(e) => state.setSort(e.target.value)}>
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </NativeSelect>
        {activeCount > 0 && (
          <Button
            variant="ghost"
            className="col-span-2 md:col-span-1"
            onClick={() => {
              setSearch('')
              state.clear()
            }}
          >
            <X aria-hidden /> Limpar
          </Button>
        )}
      </div>
    </div>
  )
}
