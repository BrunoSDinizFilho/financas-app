/**
 * Valores monetários trafegam e são somados SEMPRE em centavos inteiros.
 * Conversão para reais só acontece na exibição.
 */
export const MAX_AMOUNT_CENTS = 9_999_999_999 // R$ 99.999.999,99 (igual ao CHECK do banco)

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** 123456 -> "R$ 1.234,56" */
export function formatCents(cents: number): string {
  return brl.format(cents / 100)
}

/** 123456789 -> "R$ 1,2 mi" (eixos de gráfico) */
export function formatCentsCompact(cents: number): string {
  return brlCompact.format(cents / 100)
}

/**
 * Converte o que o usuário digitou em centavos, tratando a entrada como
 * "máscara de caixa registradora": cada dígito empurra os anteriores.
 * "1234" -> 1234 (R$ 12,34). Ignora tudo que não for dígito.
 */
export function digitsToCents(input: string): number {
  const digits = input.replace(/\D/g, '').replace(/^0+/, '').slice(0, 10)
  return digits === '' ? 0 : Number(digits)
}

export function isValidAmountCents(cents: number): boolean {
  return Number.isInteger(cents) && cents > 0 && cents <= MAX_AMOUNT_CENTS
}

/** Variação percentual entre dois totais; null quando não há base de comparação. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}
