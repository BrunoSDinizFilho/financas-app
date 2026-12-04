import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/form/CurrencyInput'
import { FormField } from '@/components/form/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { useCategories } from '@/features/categories/hooks'
import { EXPENSE_TYPES, LIMITS, PAYMENT_METHODS } from '@/lib/constants'
import { todayISO } from '@/lib/dates'
import { cn } from '@/lib/utils'
import type { ExpenseRow } from '../api'
import { useSaveExpense } from '../hooks'
import { expenseSchema, type ExpenseFormValues } from '../schema'

type Props = { open: boolean; onOpenChange: (open: boolean) => void; expense?: ExpenseRow | null }

function emptyValues(): ExpenseFormValues {
  return {
    description: '',
    amount_cents: 0,
    category_id: '',
    payment_method: 'pix',
    expense_type: 'variavel',
    expense_date: todayISO(),
    notes: '',
  }
}

function toValues(e: ExpenseRow): ExpenseFormValues {
  return {
    description: e.description,
    amount_cents: Number(e.amount_cents),
    category_id: e.category_id,
    payment_method: e.payment_method,
    expense_type: e.expense_type,
    expense_date: e.expense_date,
    notes: e.notes ?? '',
  }
}

export function ExpenseFormDialog({ open, onOpenChange, expense }: Props) {
  const categories = useCategories()
  const save = useSaveExpense()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({ resolver: zodResolver(expenseSchema), defaultValues: emptyValues() })

  useEffect(() => {
    if (open) reset(expense ? toValues(expense) : emptyValues())
  }, [open, expense, reset])

  const submit = (keepOpen: boolean) =>
    handleSubmit((v) =>
      save.mutate(
        { id: expense?.id, input: { ...v, notes: v.notes ? v.notes : null } },
        {
          onSuccess: () => {
            toast.success(expense ? 'Despesa atualizada' : 'Despesa lançada')
            if (keepOpen) {
              // "Salvar e lançar outra": mantém data, categoria e pagamento
              reset({ ...emptyValues(), expense_date: v.expense_date, category_id: v.category_id, payment_method: v.payment_method, expense_type: v.expense_type })
            } else onOpenChange(false)
          },
          onError: (e) => toast.error(e.message),
        },
      ),
    )

  const err = (name: keyof ExpenseFormValues) => ({
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `exp-${name}-error` : undefined,
  })

  return (
    <Dialog open={open} onOpenChange={(v) => !save.isPending && onOpenChange(v)}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{expense ? 'Editar despesa' : 'Nova despesa'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit(false)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="exp-amount_cents" label="Valor" error={errors.amount_cents?.message}>
              <Controller
                control={control}
                name="amount_cents"
                render={({ field }) => (
                  <CurrencyInput
                    id="exp-amount_cents"
                    autoFocus={!expense}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    {...err('amount_cents')}
                  />
                )}
              />
            </FormField>
            <FormField id="exp-expense_date" label="Data" error={errors.expense_date?.message}>
              <Input id="exp-expense_date" type="date" min="2000-01-01" {...err('expense_date')} {...register('expense_date')} />
            </FormField>
          </div>

          <FormField id="exp-description" label="Descrição" error={errors.description?.message}>
            <Input
              id="exp-description"
              placeholder="Ex.: Mercado da semana"
              maxLength={LIMITS.descriptionMax}
              {...err('description')}
              {...register('description')}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="exp-category_id" label="Categoria" error={errors.category_id?.message}>
              <NativeSelect id="exp-category_id" disabled={categories.isLoading} {...err('category_id')} {...register('category_id')}>
                <option value="" disabled>
                  {categories.isLoading ? 'Carregando…' : 'Escolha…'}
                </option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
            <FormField id="exp-payment_method" label="Pagamento" error={errors.payment_method?.message}>
              <NativeSelect id="exp-payment_method" {...err('payment_method')} {...register('payment_method')}>
                {PAYMENT_METHODS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
          </div>

          <Controller
            control={control}
            name="expense_type"
            render={({ field }) => (
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Tipo</legend>
                <div className="grid grid-cols-2 gap-1 rounded-md bg-secondary p-1" role="radiogroup">
                  {EXPENSE_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      role="radio"
                      aria-checked={field.value === t.value}
                      onClick={() => field.onChange(t.value)}
                      className={cn(
                        'cursor-pointer rounded-sm py-1.5 text-sm font-medium text-muted-foreground transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none',
                        field.value === t.value && 'bg-card text-foreground shadow-xs',
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          />

          <FormField id="exp-notes" label="Observações (opcional)" error={errors.notes?.message}>
            <Textarea id="exp-notes" rows={2} maxLength={LIMITS.notesMax} {...err('notes')} {...register('notes')} />
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={save.isPending}>
              Cancelar
            </Button>
            {!expense && (
              <Button type="button" variant="secondary" onClick={submit(true)} disabled={save.isPending}>
                Salvar e lançar outra
              </Button>
            )}
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" aria-hidden />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
