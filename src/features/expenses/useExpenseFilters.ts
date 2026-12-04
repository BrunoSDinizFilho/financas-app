import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useToday } from '@/lib/useToday'
import { monthRange, parseMonthParam, toMonthParam } from '@/lib/dates'
import type { ExpenseFilters, ExpenseSort } from './api'

export const PAGE_SIZE = 20
const SORTS: ExpenseSort[] = ['date_desc', 'date_asc', 'amount_desc', 'amount_asc']

/**
 * Filtros vivem na URL (?mes=2026-12&cat=...&pag=pix&tipo=fixa&q=...&ordem=...&p=2):
 * dá para voltar, recarregar e compartilhar o link sem perder o estado.
 */
export function useExpenseFilters() {
  const today = useToday()
  const [params, setParams] = useSearchParams()

  const month = useMemo(() => parseMonthParam(params.get('mes')) ?? today, [params, today])
  const sortParam = params.get('ordem') as ExpenseSort | null
  const ui = {
    month,
    search: params.get('q') ?? '',
    categoryId: params.get('cat') ?? '',
    paymentMethod: params.get('pag') ?? '',
    expenseType: params.get('tipo') ?? '',
    sort: sortParam && SORTS.includes(sortParam) ? sortParam : ('date_desc' as ExpenseSort),
    page: Math.max(1, Number(params.get('p')) || 1),
  }

  const { start, end } = monthRange(month)
  const filters: ExpenseFilters = {
    start,
    end,
    search: ui.search.trim() || undefined,
    categoryIds: ui.categoryId ? [ui.categoryId] : undefined,
    paymentMethods: ui.paymentMethod ? [ui.paymentMethod] : undefined,
    expenseType: ui.expenseType || undefined,
    sort: ui.sort,
    page: ui.page,
    pageSize: PAGE_SIZE,
  }

  /** Atualiza chaves; qualquer mudança de filtro volta para a página 1. */
  const update = (patch: Record<string, string | null>, opts: { keepPage?: boolean } = {}) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(patch)) {
          if (v) next.set(k, v)
          else next.delete(k)
        }
        if (!opts.keepPage) next.delete('p')
        return next
      },
      { replace: true },
    )

  const activeCount = [ui.search, ui.categoryId, ui.paymentMethod, ui.expenseType].filter(Boolean).length

  return {
    ui,
    filters,
    activeCount,
    setMonth: (d: Date) => update({ mes: toMonthParam(d) }),
    setSearch: (q: string) => update({ q }),
    setCategory: (id: string) => update({ cat: id }),
    setPaymentMethod: (v: string) => update({ pag: v }),
    setExpenseType: (v: string) => update({ tipo: v }),
    setSort: (v: string) => update({ ordem: v === 'date_desc' ? null : v }),
    setPage: (p: number) => update({ p: p > 1 ? String(p) : null }, { keepPage: true }),
    clear: () => update({ q: null, cat: null, pag: null, tipo: null }),
  }
}
