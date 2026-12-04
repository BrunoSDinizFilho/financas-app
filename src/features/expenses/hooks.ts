import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { createExpense, deleteExpense, searchExpenses, updateExpense, type ExpenseFilters, type ExpenseInput } from './api'

export function useExpenses(filters: ExpenseFilters) {
  return useQuery({
    queryKey: queryKeys.expenseList(filters),
    queryFn: () => searchExpenses(filters),
    // Mantém a página anterior na tela enquanto carrega a próxima (sem "piscar").
    placeholderData: keepPreviousData,
  })
}

function useInvalidate() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: queryKeys.expenses }),
      qc.invalidateQueries({ queryKey: queryKeys.reports }),
      qc.invalidateQueries({ queryKey: ['categories', 'usage'] }),
    ])
}

export function useSaveExpense() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: ExpenseInput }) =>
      id ? updateExpense(id, input) : createExpense(input),
    onSuccess: invalidate,
  })
}

export function useDeleteExpense() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: (id: string) => deleteExpense(id), onSuccess: invalidate })
}
