import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CategoryDot } from '@/features/categories/components/CategoryDot'
import { expenseTypeLabel, paymentMethodLabel } from '@/lib/constants'
import { formatDateBR } from '@/lib/dates'
import { formatCents } from '@/lib/money'
import type { ExpenseRow } from '../api'

type Props = {
  rows: ExpenseRow[]
  onEdit: (e: ExpenseRow) => void
  onDelete: (e: ExpenseRow) => void
}

/** Tabela no desktop, lista compacta no celular (toque na linha edita). */
export function ExpenseList({ rows, onEdit, onDelete }: Props) {
  return (
    <>
      <table className="hidden w-full text-sm md:table">
        <thead className="border-b text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-2.5 font-medium">Data</th>
            <th className="px-4 py-2.5 font-medium">Descrição</th>
            <th className="px-4 py-2.5 font-medium">Categoria</th>
            <th className="px-4 py-2.5 font-medium">Pagamento</th>
            <th className="px-4 py-2.5 text-right font-medium">Valor</th>
            <th className="w-24 px-2 py-2.5">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="border-b last:border-0 hover:bg-secondary/50">
              <td className="tabular px-4 py-2.5 whitespace-nowrap text-muted-foreground">{formatDateBR(e.expense_date)}</td>
              <td className="max-w-72 px-4 py-2.5">
                <div className="truncate font-medium" title={e.description}>
                  {e.description}
                </div>
                {e.notes && (
                  <div className="truncate text-xs text-muted-foreground" title={e.notes}>
                    {e.notes}
                  </div>
                )}
              </td>
              <td className="px-4 py-2.5">
                <span className="inline-flex items-center gap-2">
                  <CategoryDot color={e.category_color} />
                  {e.category_name}
                </span>
              </td>
              <td className="px-4 py-2.5 whitespace-nowrap">
                {paymentMethodLabel(e.payment_method)}
                {e.expense_type === 'fixa' && (
                  <Badge variant="secondary" className="ml-2">
                    {expenseTypeLabel(e.expense_type)}
                  </Badge>
                )}
              </td>
              <td className="tabular px-4 py-2.5 text-right font-semibold whitespace-nowrap">{formatCents(Number(e.amount_cents))}</td>
              <td className="px-2 py-1 text-right whitespace-nowrap">
                <Button variant="ghost" size="icon" aria-label={`Editar ${e.description}`} onClick={() => onEdit(e)}>
                  <Pencil aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  aria-label={`Excluir ${e.description}`}
                  onClick={() => onDelete(e)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="md:hidden">
        {rows.map((e) => (
          <li key={e.id} className="flex items-center gap-1 border-b last:border-0">
            <button
              type="button"
              onClick={() => onEdit(e)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-left"
              aria-label={`Editar ${e.description}`}
            >
              <CategoryDot color={e.category_color} className="size-3" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{e.description}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {formatDateBR(e.expense_date)} · {e.category_name} · {paymentMethodLabel(e.payment_method)}
                </span>
              </span>
              <span className="tabular text-sm font-semibold whitespace-nowrap">{formatCents(Number(e.amount_cents))}</span>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="mr-1 text-muted-foreground hover:text-destructive"
              aria-label={`Excluir ${e.description}`}
              onClick={() => onDelete(e)}
            >
              <Trash2 aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
    </>
  )
}
