/**
 * Chaves do React Query num lugar só. Toda mutação de despesa invalida
 * 'expenses' e 'reports'; de categoria, também 'categories'.
 */
export const queryKeys = {
  categories: ['categories'] as const,
  categoryUsage: (id: string) => ['categories', 'usage', id] as const,
  expenses: ['expenses'] as const,
  expenseList: (filters: unknown) => ['expenses', 'list', filters] as const,
  reports: ['reports'] as const,
  reportMonthly: (start: string, end: string) => ['reports', 'monthly', start, end] as const,
  reportBreakdown: (start: string, end: string) => ['reports', 'breakdown', start, end] as const,
}
