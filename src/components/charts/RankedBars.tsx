import { formatCents } from '@/lib/money'

export type RankedItem = { key: string; label: string; color?: string | null; totalCents: number; count: number }

type Props = { items: RankedItem[]; total: number; max?: number; showDots?: boolean }

/**
 * Barras horizontais ordenadas (melhor que pizza para comparar tamanhos).
 * Nome e valor ficam em texto; a cor da categoria só identifica.
 */
export function RankedBars({ items, total, max = 6, showDots = true }: Props) {
  const top = items.slice(0, max)
  const rest = items.slice(max)
  const rows: RankedItem[] = rest.length
    ? [
        ...top,
        {
          key: '__outras',
          label: `Outras (${rest.length})`,
          color: null,
          totalCents: rest.reduce((s, r) => s + r.totalCents, 0),
          count: rest.reduce((s, r) => s + r.count, 0),
        },
      ]
    : top
  const largest = Math.max(...rows.map((r) => r.totalCents), 1)

  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const share = total > 0 ? (r.totalCents / total) * 100 : 0
        return (
          <li key={r.key} title={`${r.label}: ${formatCents(r.totalCents)} · ${r.count} lançamento(s)`}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                {showDots && (
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full bg-chart-muted"
                    style={r.color ? { backgroundColor: r.color } : undefined}
                  />
                )}
                <span className="truncate">{r.label}</span>
              </span>
              <span className="tabular shrink-0 font-medium">
                {formatCents(r.totalCents)}
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {share.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%
                </span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-secondary">
              <div
                className={r.key === '__outras' ? 'h-2 rounded-full bg-chart-muted' : 'h-2 rounded-full bg-chart-1'}
                style={{ width: `${(r.totalCents / largest) * 100}%`, ...(r.color ? { backgroundColor: r.color } : {}) }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
