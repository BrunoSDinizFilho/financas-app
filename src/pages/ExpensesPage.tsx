import { ChevronLeft, ChevronRight, Plus, Receipt, SearchX } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { ExpenseRow } from '@/features/expenses/api'
import { ExpenseFiltersBar } from '@/features/expenses/components/ExpenseFiltersBar'
import { ExpenseFormDialog } from '@/features/expenses/components/ExpenseFormDialog'
import { ExpenseList } from '@/features/expenses/components/ExpenseList'
import { useDeleteExpense, useExpenses } from '@/features/expenses/hooks'
import { PAGE_SIZE, useExpenseFilters } from '@/features/expenses/useExpenseFilters'
import { formatDateBR } from '@/lib/dates'
import { formatCents } from '@/lib/money'

export function ExpensesPage() {
  const state = useExpenseFilters()
  const expenses = useExpenses(state.filters)
  const remove = useDeleteExpense()
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState<ExpenseRow | null>(null)
  const [deleting, setDeleting] = useState<ExpenseRow | null>(null)

  // ?nova=1 abre o formulário (botão "Nova despesa" do menu, de qualquer tela)
  const creating = params.get('nova') === '1'
  const formOpen = creating || !!editing
  const closeForm = () => {
    setEditing(null)
    if (creating)
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete('nova')
          return next
        },
        { replace: true },
      )
  }
  const openNew = () =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('nova', '1')
        return next
      },
      { replace: true },
    )

  const data = expenses.data
  const totalPages = data ? Math.max(1, Math.ceil(data.totalCount / PAGE_SIZE)) : 1

  const onConfirmDelete = () => {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success('Despesa excluída')
        setDeleting(null)
        // Se a página ficou vazia, volta uma
        if (data && data.rows.length === 1 && state.ui.page > 1) state.setPage(state.ui.page - 1)
      },
      onError: (e) => toast.error(e.message),
    })
  }

  return (
    <>
      <PageHeader
        title="Despesas"
        description={
          data ? (
            <>
              <span className="tabular font-semibold text-foreground">{formatCents(data.totalCents)}</span> em{' '}
              {data.totalCount} {data.totalCount === 1 ? 'lançamento' : 'lançamentos'}
              {state.activeCount > 0 && ' (com filtros)'}
            </>
          ) : (
            'Carregando…'
          )
        }
        actions={
          <Button onClick={openNew} className="hidden md:inline-flex">
            <Plus aria-hidden /> Nova despesa
          </Button>
        }
      />

      <ExpenseFiltersBar state={state} />

      {expenses.isLoading ? (
        <Card className="gap-0 py-0">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 border-b px-4 py-3 last:border-0">
              <Skeleton className="size-3 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </Card>
      ) : expenses.isError ? (
        <ErrorState message={expenses.error.message} onRetry={() => expenses.refetch()} />
      ) : data && data.rows.length === 0 ? (
        state.activeCount > 0 ? (
          <EmptyState
            icon={SearchX}
            title="Nada encontrado"
            description="Nenhum lançamento bate com esses filtros neste mês."
            action={
              <Button variant="outline" onClick={state.clear}>
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Receipt}
            title="Nenhuma despesa neste mês"
            description="Lance a primeira para começar a acompanhar."
            action={
              <Button onClick={openNew}>
                <Plus aria-hidden /> Nova despesa
              </Button>
            }
          />
        )
      ) : data ? (
        <>
          <Card className={`gap-0 overflow-hidden py-0 transition-opacity ${expenses.isPlaceholderData ? 'opacity-60' : ''}`}>
            <ExpenseList rows={data.rows} onEdit={setEditing} onDelete={setDeleting} />
          </Card>
          {totalPages > 1 && (
            <nav aria-label="Paginação" className="mt-4 flex items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground">
                Página {state.ui.page} de {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={state.ui.page <= 1}
                  onClick={() => state.setPage(state.ui.page - 1)}
                >
                  <ChevronLeft aria-hidden /> Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={state.ui.page >= totalPages}
                  onClick={() => state.setPage(state.ui.page + 1)}
                >
                  Próxima <ChevronRight aria-hidden />
                </Button>
              </div>
            </nav>
          )}
        </>
      ) : null}

      <ExpenseFormDialog open={formOpen} onOpenChange={(v) => !v && closeForm()} expense={editing} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(v) => !v && setDeleting(null)}
        title="Excluir despesa?"
        description={
          deleting && (
            <>
              <strong>{deleting.description}</strong> · {formatCents(Number(deleting.amount_cents))} em{' '}
              {formatDateBR(deleting.expense_date)}. Essa ação não pode ser desfeita.
            </>
          )
        }
        confirmLabel="Excluir"
        destructive
        pending={remove.isPending}
        onConfirm={onConfirmDelete}
      />
    </>
  )
}
