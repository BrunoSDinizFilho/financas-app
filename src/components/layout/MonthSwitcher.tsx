import { addMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatMonthYear } from '@/lib/dates'

type MonthSwitcherProps = { month: Date; onChange: (month: Date) => void }

/** Navegação ‹ mês › usada no dashboard e na lista de despesas. */
export function MonthSwitcher({ month, onChange }: MonthSwitcherProps) {
  return (
    <div className="flex items-center gap-1 rounded-md border bg-card p-0.5 shadow-xs">
      <Button variant="ghost" size="icon" className="size-8" aria-label="Mês anterior" onClick={() => onChange(addMonths(month, -1))}>
        <ChevronLeft aria-hidden />
      </Button>
      <span className="min-w-36 text-center text-sm font-medium" aria-live="polite">
        {formatMonthYear(month)}
      </span>
      <Button variant="ghost" size="icon" className="size-8" aria-label="Próximo mês" onClick={() => onChange(addMonths(month, 1))}>
        <ChevronRight aria-hidden />
      </Button>
    </div>
  )
}
