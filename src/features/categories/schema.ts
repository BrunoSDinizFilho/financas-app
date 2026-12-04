import { z } from 'zod'
import { LIMITS } from '@/lib/constants'

export const CATEGORY_COLORS = [
  '#2563EB', '#16A34A', '#0891B2', '#DC2626', '#7C3AED',
  '#EA580C', '#DB2777', '#4F46E5', '#0D9488', '#CA8A04', '#64748B',
] as const

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome')
    .max(LIMITS.categoryNameMax, `Use até ${LIMITS.categoryNameMax} caracteres`),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Cor inválida'),
})
export type CategoryFormValues = z.infer<typeof categorySchema>
