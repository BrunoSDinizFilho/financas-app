import * as React from 'react'
import { Input } from '@/components/ui/input'
import { digitsToCents, formatCents } from '@/lib/money'

type CurrencyInputProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  value: number // centavos
  onChange: (cents: number) => void
}

/**
 * Campo de valor em R$ com máscara de caixa registradora: digitar 1-2-3-4 mostra R$ 12,34.
 * Nunca passa por float; o valor do formulário já sai em centavos.
 */
export function CurrencyInput({ value, onChange, ...props }: CurrencyInputProps) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className="tabular text-right text-lg font-semibold md:text-base"
      value={value ? formatCents(value) : ''}
      placeholder="R$ 0,00"
      onChange={(e) => onChange(digitsToCents(e.target.value))}
    />
  )
}
