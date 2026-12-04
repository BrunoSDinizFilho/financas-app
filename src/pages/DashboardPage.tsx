import { addMonths, getDaysInMonth, isSameMonth } from 'date-fns'
import { CalendarDays, Plus, Receipt, Repeat, Wallet } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { MonthlyBarChart } from '@/components/charts/MonthlyBarChart'
import { RankedBars, type RankedItem } from '@/components/charts/RankedBars'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { MonthSwitcher } from '@/components/layout/MonthSwitcher'
import { NEW_EXPENSE_PATH } from '@/components/layout/nav'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CategoryDot } from '@/features/categories/components/CategoryDot'
import { KpiCard } from '@/features/dashboard/components/KpiCard'
import { useBreakdownReport, useMonthlyReport } from '@/features/dashboard/hooks'
import { useExpenses } from '@/features/expenses/hooks'
import { paymentMethodLabel } from '@/lib/constants'
import { formatDateBR, lastMonthsRange, monthRange, parseISODate, parseMonthParam, toMonthParam } from '@/lib/dates'
import { formatCents, percentChange } from '@/lib/money'
import { useToday } from '@/lib/useToday'

const MONTHS_IN_CHART = 6

export function DashboardPage() {
  const today = useToday()
  const [params, setParams] = useSearchParams()
  const month = parseMonthParam(params.get('mes')) ?? today
  const setMonth = (d: Date) => setParams({ mes: toMonthParam(d) }, { replace: true })

  const { start, end } = monthRange(month)
  const series = lastMonthsRange(month, MONTHS_IN_CHART)
  const monthly = useMonthlyReport(series.start, series.end)
  const breakdown = useBreakdownReport(start, end)
  const recent = useExpenses({ start, end, sort: 'date_desc', page: 1, pageSize: 5 })

  const current = monthly.data?.find((m) => m.month === start)
  const previous = monthly.data?.find((m) => m.month === monthRange(addMonths(month, -1)).start)
  const total = current?.totalCents ?? 0
  const count = current?.count ?? 0
  // Mês corrente: média sobre os dias já passados; meses fechados: sobre o mês inteiro
  const days = isSameMonth(month, today) ? today.getDate() : getDaysInMonth(month)

  const rows = breakdown.data ?? []
  const toItem = (r: (typeof rows)[number], label?: string): RankedItem => ({
    key: r.key,
    label: label ?? r.label ?? r.key,
    color: r.color,
    totalCents: Number(r.total_cents),
    count: Number(r.expense_count),
  })
  const byCategory = rows.filter((r) => r.dimension === 'category').map((r) => toItem(r))
  const byPayment = rows
    .filter((r) => r.dimension === 'payment_method')
    .map((r) => ({ ...toItem(r, paymentMethodLabel(r.key)), color: null }))
  const fixed = rows.find((r) => r.dimension === 'expense_type' && r.key === 'fixa')
  const fixedCents = fixed ? Number(fixed.total_cents) : 0

  const loading = monthly.isLoading || breakdown.isLoading
  const error = monthly.error ?? breakdown.error

  return (
    <>
      <PageHeader
        title="Visão geral"
        description="Gastos do casal no mês selecionado."
        actions={<MonthSwitcher month={month} onChange={setMonth} />}
      />

      {error ? (
        <ErrorState
          message={error.message}
          onRetry={() => {
            monthly.refetch()
            breakdown.refetch()
          }}
        />
      ) : (
        <div className="space-y-6">
          <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {loading ? (
              Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[104px] rounded-xl" />)
            ) : (
              <>
                <KpiCard
                  label="Total do mês"
                  value={formatCents(total)}
                  icon={Wallet}
                  change={previous ? percentChange(total, previous.totalCents) : null}
                  hint={previous?.totalCents ? 'vs mês anterior' : 'sem mês anterior'}
                />
                <KpiCard label="Média por dia" value={formatCents(Math.round(total / days))} icon={CalendarDays} hint={`${days} dias`} />
                <KpiCard
                  label="Lançamentos"
                  value={String(count)}
                  icon={Receipt}
                  hint={count ? `média ${formatCents(Math.round(total / count))}` : undefined}
                />
                <KpiCard
                  label="Despesas fixas"
                  value={formatCents(fixedCents)}
                  icon={Repeat}
                  hint={total ? `${Math.round((fixedCents / total) * 100)}% do total` : undefined}
                />
              </>
            )}
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Últimos {MONTHS_IN_CHART} meses</CardTitle>
              <CardDescription>Toque em uma barra para ver o mês.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 w-full" />
              ) : (
                <MonthlyBarChart
                  data={monthly.data ?? []}
                  selectedMonth={start}
                  onSelect={(m) => setMonth(parseISODate(m))}
                />
              )}
            </CardContent>
          </Card>

          {!loading && total === 0 ? (
            <EmptyState
              icon={Receipt}
              title="Nenhuma despesa neste mês"
              description="Os gráficos por categoria e pagamento aparecem depois do primeiro lançamento."
              action={
                <Button asChild>
                  <Link to={NEW_EXPENSE_PATH}>
                    <Plus aria-hidden /> Nova despesa
                  </Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Por categoria</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? <Skeleton className="h-48 w-full" /> : <RankedBars items={byCategory} total={total} />}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Por forma de pagamento</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? <Skeleton className="h-48 w-full" /> : <RankedBars items={byPayment} total={total} showDots={false} />}
                </CardContent>
              </Card>
            </div>
          )}

          {recent.data && recent.data.rows.length > 0 && (
            <Card className="gap-0 pb-0">
              <CardHeader className="flex-row items-center justify-between pb-3">
                <CardTitle>Últimos lançamentos</CardTitle>
                <Button asChild variant="link" size="sm" className="h-auto p-0">
                  <Link to={`/despesas?mes=${toMonthParam(month)}`}>Ver todos</Link>
                </Button>
              </CardHeader>
              <ul className="border-t">
                {recent.data.rows.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 border-b px-5 py-3 last:border-0">
                    <CategoryDot color={e.category_color} className="size-3" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{e.description}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {formatDateBR(e.expense_date)} · {e.category_name}
                      </span>
                    </span>
                    <span className="tabular text-sm font-semibold">{formatCents(Number(e.amount_cents))}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </>
  )
}
