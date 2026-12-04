import { toAppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import type { Database, TablesInsert } from '@/types/database.types'

export type ExpenseRow = Database['public']['Functions']['search_expenses']['Returns'][number]
export type ExpenseInput = Pick<
  TablesInsert<'expenses'>,
  'description' | 'amount_cents' | 'category_id' | 'payment_method' | 'expense_type' | 'expense_date' | 'notes'
>

export type ExpenseSort = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'

export type ExpenseFilters = {
  start: string
  end: string // exclusivo
  search?: string
  categoryIds?: string[]
  paymentMethods?: string[]
  expenseType?: string
  sort: ExpenseSort
  page: number // começa em 1
  pageSize: number
}

export type ExpensePage = { rows: ExpenseRow[]; totalCount: number; totalCents: number }

/** Uma chamada traz a página + totais do filtro inteiro (window functions no banco). */
export async function searchExpenses(f: ExpenseFilters): Promise<ExpensePage> {
  const { data, error } = await supabase.rpc('search_expenses', {
    p_start: f.start,
    p_end: f.end,
    p_sort: f.sort,
    p_limit: f.pageSize,
    p_offset: (f.page - 1) * f.pageSize,
    ...(f.search ? { p_search: f.search } : {}),
    ...(f.categoryIds?.length ? { p_category_ids: f.categoryIds } : {}),
    ...(f.paymentMethods?.length ? { p_payment_methods: f.paymentMethods } : {}),
    ...(f.expenseType ? { p_expense_type: f.expenseType } : {}),
  })
  if (error) throw toAppError(error, 'Não foi possível carregar as despesas.')
  const first = data[0]
  return {
    rows: data,
    totalCount: first ? Number(first.total_count) : 0,
    totalCents: first ? Number(first.total_amount_cents) : 0,
  }
}

export async function createExpense(input: ExpenseInput): Promise<void> {
  const { error } = await supabase.from('expenses').insert(input)
  if (error) throw toAppError(error, 'Não foi possível salvar a despesa.')
}

export async function updateExpense(id: string, input: ExpenseInput): Promise<void> {
  const { error } = await supabase.from('expenses').update(input).eq('id', id)
  if (error) throw toAppError(error, 'Não foi possível salvar a despesa.')
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase.from('expenses').delete().eq('id', id)
  if (error) throw toAppError(error, 'Não foi possível excluir a despesa.')
}
