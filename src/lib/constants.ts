/**
 * Listas fechadas espelhadas nos CHECKs do banco.
 * Alterar aqui exige migração correspondente (e vice-versa).
 */
export const PAYMENT_METHODS = [
  { value: 'pix', label: 'Pix' },
  { value: 'credito', label: 'Crédito' },
  { value: 'debito', label: 'Débito' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'transferencia', label: 'Transferência' },
  { value: 'outros', label: 'Outros' },
] as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['value']

export const EXPENSE_TYPES = [
  { value: 'fixa', label: 'Fixa' },
  { value: 'variavel', label: 'Variável' },
] as const

export type ExpenseType = (typeof EXPENSE_TYPES)[number]['value']

const paymentLabels = Object.fromEntries(PAYMENT_METHODS.map((p) => [p.value, p.label]))
const typeLabels = Object.fromEntries(EXPENSE_TYPES.map((t) => [t.value, t.label]))

export function paymentMethodLabel(value: string): string {
  return paymentLabels[value] ?? value
}

export function expenseTypeLabel(value: string): string {
  return typeLabels[value] ?? value
}

export const LIMITS = {
  descriptionMax: 120,
  notesMax: 500,
  categoryNameMax: 50,
} as const
