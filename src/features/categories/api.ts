import { toAppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/types/database.types'

export type Category = Tables<'categories'>
export type CategoryInput = { name: string; color: string | null }

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if (error) throw toAppError(error, 'Não foi possível carregar as categorias.')
  return data
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase.from('categories').insert(input).select().single()
  if (error) throw toAppError(error, 'Não foi possível criar a categoria.')
  return data
}

export async function updateCategory(id: string, input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase.from('categories').update(input).eq('id', id).select().single()
  if (error) throw toAppError(error, 'Não foi possível salvar a categoria.')
  return data
}

/** Quantos lançamentos usam a categoria (decide se a exclusão precisa reatribuir). */
export async function countExpensesInCategory(id: string): Promise<number> {
  const { count, error } = await supabase
    .from('expenses')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id)
  if (error) throw toAppError(error)
  return count ?? 0
}

/** Exclui; se houver lançamentos, move para reassignTo antes (tudo numa transação no banco). */
export async function deleteCategory(id: string, reassignTo: string | null): Promise<void> {
  const { error } = await supabase.rpc('delete_category', {
    p_category_id: id,
    ...(reassignTo ? { p_reassign_to: reassignTo } : {}),
  })
  if (error) throw toAppError(error, 'Não foi possível excluir a categoria.')
}
