import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type KpiCardProps = {
  label: string
  value: string
  icon: LucideIcon
  /** Variação % vs período anterior. Em despesas, subir é ruim (vermelho). */
  change?: number | null
  hint?: string
}

export function KpiCard({ label, value, icon: Icon, change, hint }: KpiCardProps) {
  const hasChange = change !== undefined && change !== null && Number.isFinite(change)
  const up = hasChange && change > 0
  return (
    <Card className="gap-3 py-4">
      <div className="flex items-center justify-between px-4">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-md bg-accent text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <div className="px-4">
        <div className="tabular truncate text-2xl font-semibold tracking-tight">{value}</div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          {hasChange && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 font-medium',
                up ? 'text-destructive' : 'text-success',
              )}
            >
              {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {Math.abs(change).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
            </span>
          )}
          {hint && <span className="truncate">{hint}</span>}
        </div>
      </div>
    </Card>
  )
}
