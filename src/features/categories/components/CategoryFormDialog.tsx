import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { FormField } from '@/components/form/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { LIMITS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Category } from '../api'
import { useSaveCategory } from '../hooks'
import { CATEGORY_COLORS, categorySchema, type CategoryFormValues } from '../schema'

type Props = { open: boolean; onOpenChange: (open: boolean) => void; category?: Category | null }

export function CategoryFormDialog({ open, onOpenChange, category }: Props) {
  const save = useSaveCategory()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', color: CATEGORY_COLORS[0] },
  })

  useEffect(() => {
    if (open) reset({ name: category?.name ?? '', color: category?.color ?? CATEGORY_COLORS[0] })
  }, [open, category, reset])

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { id: category?.id, input: values },
      {
        onSuccess: () => {
          toast.success(category ? 'Categoria atualizada' : 'Categoria criada')
          onOpenChange(false)
        },
        onError: (e) => toast.error(e.message),
      },
    ),
  )

  return (
    <Dialog open={open} onOpenChange={(v) => !save.isPending && onOpenChange(v)}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{category ? 'Editar categoria' : 'Nova categoria'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField id="cat-name" label="Nome" error={errors.name?.message}>
            <Input
              id="cat-name"
              maxLength={LIMITS.categoryNameMax}
              autoFocus
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'cat-name-error' : undefined}
              {...register('name')}
            />
          </FormField>
          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Cor</legend>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_COLORS.map((c) => {
                    const selected = field.value.toUpperCase() === c
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Cor ${c}`}
                        aria-pressed={selected}
                        onClick={() => field.onChange(c)}
                        className={cn(
                          'flex size-8 cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-card transition focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none',
                          selected && 'ring-2 ring-foreground',
                        )}
                        style={{ backgroundColor: c }}
                      >
                        {selected && <Check className="size-4 text-white" aria-hidden />}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={save.isPending}>
              Cancelar
            </Button>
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
