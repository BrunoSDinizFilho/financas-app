import { CalendarDays, Receipt, Tag, TrendingDown, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { KpiCard } from '@/features/dashboard/components/KpiCard'
import { formatCents } from '@/lib/money'

/**
 * Guia visual da Etapa 1, só para validar a identidade.
 * Os valores abaixo são EXEMPLOS de layout e esta rota sai do app na Etapa 3.
 */
const swatches = [
  { name: 'Primária (azul)', className: 'bg-primary' },
  { name: 'Texto (marinho)', className: 'bg-foreground' },
  { name: 'Fundo', className: 'bg-background border' },
  { name: 'Destaque claro', className: 'bg-accent' },
  { name: 'Positivo', className: 'bg-success' },
  { name: 'Despesa / alerta', className: 'bg-destructive' },
  { name: 'Borda', className: 'bg-border' },
]

const chartColors = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6']

export function StyleGuidePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 md:px-8">
      <header className="space-y-1">
        <Badge variant="secondary">Etapa 1 · guia visual</Badge>
        <h1 className="text-2xl font-semibold tracking-tight">Identidade visual</h1>
        <p className="text-sm text-muted-foreground">
          Valores ilustrativos apenas para validar cores, tipografia e componentes. Nada aqui vem do banco.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Paleta</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {swatches.map((s) => (
            <div key={s.name} className="space-y-1.5">
              <div className={`h-14 rounded-lg ${s.className}`} />
              <p className="text-xs text-muted-foreground">{s.name}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          {chartColors.map((c) => (
            <div key={c} className={`h-3 flex-1 rounded-full ${c}`} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Sequência de cores dos gráficos</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Indicadores</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Despesas do mês" value={formatCents(482_390)} icon={Wallet} change={8.4} hint="vs. mês anterior" />
          <KpiCard label="Mês anterior" value={formatCents(445_010)} icon={CalendarDays} hint="novembro" />
          <KpiCard label="Lançamentos" value="37" icon={Receipt} change={-5.1} hint="vs. mês anterior" />
          <KpiCard label="Maior categoria" value="Moradia" icon={Tag} hint={`${formatCents(180_000)} · 37%`} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Formulário</CardTitle>
            <CardDescription>Campos, rótulos e botões</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sg-desc">Descrição</Label>
              <Input id="sg-desc" placeholder="Ex.: Mercado da semana" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="sg-valor">Valor</Label>
                <Input id="sg-valor" inputMode="numeric" placeholder="R$ 0,00" className="tabular" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sg-data">Data</Label>
                <Input id="sg-data" placeholder="dd/mm/aaaa" aria-invalid />
                <p className="text-xs text-destructive">Informe uma data válida</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => toast.success('Despesa cadastrada')}>Salvar despesa</Button>
              <Button variant="outline" onClick={() => toast.error('Não foi possível salvar. Tente novamente.')}>
                Simular erro
              </Button>
              <Button variant="ghost">Cancelar</Button>
              <Button variant="destructive">Excluir</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lista compacta</CardTitle>
            <CardDescription>Como uma despesa aparece no celular</CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {[
              { d: 'Aluguel', c: 'Moradia', v: 180_000, t: 'Fixa' },
              { d: 'Mercado', c: 'Alimentação', v: 42_350, t: 'Variável' },
              { d: 'Streaming', c: 'Assinaturas', v: 3_990, t: 'Fixa' },
            ].map((e) => (
              <div key={e.d} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.d}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Badge variant="secondary">{e.c}</Badge>
                    <span className="text-xs text-muted-foreground">{e.t} · 04/12/2026</span>
                  </div>
                </div>
                <span className="tabular shrink-0 text-sm font-semibold text-destructive">− {formatCents(e.v)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-1">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Carregando</h2>
          <Card className="gap-3 px-5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </Card>
        </div>
        <div className="space-y-3 lg:col-span-1">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Erro</h2>
          <ErrorState onRetry={() => toast('Tentando novamente…')} />
        </div>
        <div className="space-y-3 lg:col-span-1">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Sem dados</h2>
          <EmptyState
            icon={TrendingDown}
            title="Nenhuma despesa ainda"
            description="Cadastre o primeiro lançamento para ver seus indicadores."
            action={<Button size="sm">Nova despesa</Button>}
            className="py-8"
          />
        </div>
      </section>
    </div>
  )
}
