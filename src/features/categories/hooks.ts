import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import {
  countExpensesInCategory,
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
  type CategoryInput,
} from './api'

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: listCategories, staleTime: 5 * 60_000 })
}

export function useCategoryUsage(id: string | null) {
  return useQuery({
    queryKey: queryKeys.categoryUsage(id ?? ''),
    queryFn: () => countExpensesInCategory(id!),
    enabled: !!id,
    staleTime: 0,
  })
}

/** Categoria muda nome/cor exibidos nas despesas e nos relatórios: invalida tudo. */
function useInvalidateAll() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: queryKeys.categories }),
      qc.invalidateQueries({ queryKey: queryKeys.expenses }),
      qc.invalidateQueries({ queryKey: queryKeys.reports }),
    ])
}

export function useSaveCategory() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CategoryInput }) =>
      id ? updateCategory(id, input) : createCategory(input),
    onSuccess: invalidate,
  })
}

export function useDeleteCategory() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: ({ id, reassignTo }: { id: string; reassignTo: string | null }) => deleteCategory(id, reassignTo),
    onSuccess: invalidate,
  })
}
