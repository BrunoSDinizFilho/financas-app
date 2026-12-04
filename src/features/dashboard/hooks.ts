import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { getBreakdown, getMonthly } from './api'

export function useMonthlyReport(start: string, end: string) {
  return useQuery({ queryKey: queryKeys.reportMonthly(start, end), queryFn: () => getMonthly(start, end) })
}

export function useBreakdownReport(start: string, end: string) {
  return useQuery({ queryKey: queryKeys.reportBreakdown(start, end), queryFn: () => getBreakdown(start, end) })
}
