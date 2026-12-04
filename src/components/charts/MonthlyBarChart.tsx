import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMonthShort, parseISODate } from '@/lib/dates'
import { formatCents, formatCentsCompact } from '@/lib/money'

type Point = { month: string; totalCents: number; count: number }
type Props = { data: Point[]; selectedMonth: string; onSelect?: (month: string) => void }

/** Total por mês (uma série). O mês selecionado fica em azul cheio; os demais, mais claros. */
export function MonthlyBarChart({ data, selectedMonth, onSelect }: Props) {
  const rows = data.map((d) => ({ ...d, label: formatMonthShort(parseISODate(d.month)) }))
  return (
    <div className="h-56 w-full" role="img" aria-label="Total de despesas por mês">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: 4 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <YAxis
            width={64}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            tickFormatter={(v: number) => formatCentsCompact(v)}
          />
          <Tooltip
            cursor={{ fill: 'var(--secondary)' }}
            content={({ active, payload }) => {
              const p = active && payload?.[0]?.payload as (Point & { label: string }) | undefined
              if (!p) return null
              return (
                <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
                  <div className="font-medium capitalize">{p.label}</div>
                  <div className="tabular text-sm font-semibold">{formatCents(p.totalCents)}</div>
                  <div className="text-muted-foreground">
                    {p.count} {p.count === 1 ? 'lançamento' : 'lançamentos'}
                  </div>
                </div>
              )
            }}
          />
          <Bar
            dataKey="totalCents"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
            onClick={(d: { payload?: Point }) => d.payload && onSelect?.(d.payload.month)}
            className={onSelect ? 'cursor-pointer' : undefined}
          >
            {rows.map((r) => (
              <Cell key={r.month} fill={r.month === selectedMonth ? 'var(--chart-1)' : 'var(--chart-muted)'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
