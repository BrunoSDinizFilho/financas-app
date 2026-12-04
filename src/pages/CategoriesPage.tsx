import { Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { Category } from '@/features/categories/api'
import { CategoryDot } from '@/features/categories/components/CategoryDot'
import { CategoryFormDialog } from '@/features/categories/components/CategoryFormDialog'
import { DeleteCategoryDialog } from '@/features/categories/components/DeleteCategoryDialog'
import { useCategories } from '@/features/categories/hooks'

export function CategoriesPage() {
  const categories = useCategories()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (c: Category) => {
    setEditing(c)
    setFormOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Compartilhadas entre vocês dois. Usadas nos lançamentos e nos gráficos."
        actions={
          <Button onClick={openNew}>
            <Plus aria-hidden /> Nova categoria
          </Button>
        }
      />

      {categories.isLoading ? (
        <Card className="gap-0 py-0">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 border-b px-4 py-3 last:border-0">
              <Skeleton className="size-3 rounded-full" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </Card>
      ) : categories.isError ? (
        <ErrorState message={categories.error.message} onRetry={() => categories.refetch()} />
      ) : (categories.data ?? []).length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Nenhuma categoria"
          description="Crie categorias para organizar seus lançamentos."
          action={<Button onClick={openNew}>Criar categoria</Button>}
        />
      ) : (
        <Card className="gap-0 py-0">
          <ul>
            {(categories.data ?? []).map((c) => (
              <li key={c.id} className="flex items-center gap-3 border-b px-4 py-2.5 last:border-0">
                <CategoryDot color={c.color} className="size-3" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.name}</span>
                <Button variant="ghost" size="icon" aria-label={`Editar ${c.name}`} onClick={() => openEdit(c)}>
                  <Pencil aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Excluir ${c.name}`}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleting(c)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <CategoryFormDialog open={formOpen} onOpenChange={setFormOpen} category={editing} />
      <DeleteCategoryDialog
        category={deleting}
        categories={categories.data ?? []}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
