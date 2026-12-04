import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useSignOut } from '@/features/auth/hooks'
import { useAuth } from '@/features/auth/useAuth'

export function UserMenu({ layout = 'header' }: { layout?: 'header' | 'sidebar' }) {
  const { user } = useAuth()
  const signOut = useSignOut()
  const onSignOut = () => signOut.mutate(undefined, { onError: (e) => toast.error(e.message) })

  if (layout === 'sidebar') {
    return (
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={user?.email}>
          {user?.email}
        </span>
        <Button variant="ghost" size="icon" aria-label="Sair" disabled={signOut.isPending} onClick={onSignOut}>
          <LogOut aria-hidden />
        </Button>
      </div>
    )
  }

  return (
    <Button variant="ghost" size="sm" disabled={signOut.isPending} onClick={onSignOut}>
      <LogOut aria-hidden /> Sair
    </Button>
  )
}
