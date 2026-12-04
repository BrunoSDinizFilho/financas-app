import { toAppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database.types'

type Fns = Database['public']['Functions']
export type MonthlyPoint = { month: string; totalCents: number; count: number }
export type BreakdownRow = Fns['report_breakdown']['Returns'][number]

export async function getMonthly(start: string, end: string): Promise<MonthlyPoint[]> {
  const { data, error } = await supabase.rpc('report_monthly', { p_start: start, p_end: end })
  if (error) throw toAppError(error, 'Não foi possível carregar o resumo mensal.')
  return data.map((r) => ({ month: r.month, totalCents: Number(r.total_cents), count: Number(r.expense_count) }))
}

export async function getBreakdown(start: string, end: string): Promise<BreakdownRow[]> {
  const { data, error } = await supabase.rpc('report_breakdown', { p_start: start, p_end: end })
  if (error) throw toAppError(error, 'Não foi possível carregar as quebras do mês.')
  return data
}
