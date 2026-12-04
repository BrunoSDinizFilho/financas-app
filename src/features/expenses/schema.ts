import { z } from 'zod'
import { EXPENSE_TYPES, LIMITS, PAYMENT_METHODS } from '@/lib/constants'
import { MAX_AMOUNT_CENTS } from '@/lib/money'

const paymentValues = PAYMENT_METHODS.map((p) => p.value) as [string, ...string[]]
const typeValues = EXPENSE_TYPES.map((t) => t.value) as [string, ...string[]]

/** Espelha os CHECKs do banco: o erro aparece no campo antes de chegar ao servidor. */
export const expenseSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, 'Informe a descrição')
    .max(LIMITS.descriptionMax, `Use até ${LIMITS.descriptionMax} caracteres`),
  amount_cents: z
    .number()
    .int()
    .positive('Informe um valor maior que zero')
    .max(MAX_AMOUNT_CENTS, 'Valor muito alto'),
  category_id: z.string().min(1, 'Escolha a categoria'),
  payment_method: z.enum(paymentValues, 'Escolha a forma de pagamento'),
  expense_type: z.enum(typeValues),
  expense_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data')
    .refine((d) => d >= '2000-01-01', 'Data muito antiga'),
  notes: z.string().trim().max(LIMITS.notesMax, `Use até ${LIMITS.notesMax} caracteres`),
})
export type ExpenseFormValues = z.infer<typeof expenseSchema>
