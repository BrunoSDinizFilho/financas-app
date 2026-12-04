import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import type { Category } from '../api'
import { useCategoryUsage, useDeleteCategory } from '../hooks'

type Props = {
  category: Category | null
  categories: Category[]
  onClose: () => void
}

/**
 * Exclusão segura: se a categoria tem lançamentos, exige escolher para onde
 * movê-los (o banco bloqueia excluir categoria em uso).
 */
export function DeleteCategoryDialog({ category, categories, onClose }: Props) {
  const usage = useCategoryUsage(category?.id ?? null)
  const remove = useDeleteCategory()
  const others = categories.filter((c) => c.id !== category?.id)
  const fallback = others.find((c) => c.name.toLowerCase() === 'outros') ?? others[0]
  const [picked, setPicked] = useState('')
  // Sem escolha válida (ou outra categoria aberta), usa "Outros" como destino padrão.
  const target = others.some((c) => c.id === picked) ? picked : (fallback?.id ?? '')

  const count = usage.data ?? 0
  const needsReassign = count > 0
  const blocked = usage.isLoading || usage.isError || (needsReassign && !target)

  const onConfirm = () => {
    if (!category || blocked) return
    remove.mutate(
      { id: category.id, reassignTo: needsReassign ? target : null },
      {
        onSuccess: () => {
          toast.success('Categoria excluída')
          setPicked('')
          onClose()
        },
        onError: (e) => toast.error(e.message),
      },
    )
  }

  return (
    <ConfirmDialog
      open={!!category}
      onOpenChange={(v) => !v && onClose()}
      title={`Excluir "${category?.name ?? ''}"?`}
      description="Essa ação não pode ser desfeita."
      confirmLabel={needsReassign ? 'Mover e excluir' : 'Excluir'}
      destructive
      pending={remove.isPending}
      onConfirm={onConfirm}
    >
      {usage.isLoading ? (
        <Skeleton className="h-16 w-full" />
      ) : usage.isError ? (
        <p className="text-sm text-destructive">Não foi possível verificar os lançamentos desta categoria.</p>
      ) : needsReassign ? (
        <div className="space-y-2 rounded-md bg-secondary p-3">
          <p className="text-sm">
            Ela tem <strong>{count}</strong> {count === 1 ? 'lançamento' : 'lançamentos'}. Para onde mover?
          </p>
          <Label htmlFor="reassign" className="sr-only">
            Categoria de destino
          </Label>
          <NativeSelect id="reassign" value={target} onChange={(e) => setPicked(e.target.value)}>
            {others.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Nenhum lançamento usa esta categoria.</p>
      )}
    </ConfirmDialog>
  )
}
