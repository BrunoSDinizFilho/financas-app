import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useSignOut } from '@/features/auth/hooks'
import { useAuth } from '@/features/auth/useAuth'

export function UserMenu() {
  const { user } = useAuth()
  const signOut = useSignOut()
  return (
    <div className="flex items-center gap-3">
      <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:inline">{user?.email}</span>
      <Button
        variant="outline"
        size="sm"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate(undefined, { onError: (e) => toast.error(e.message) })}
      >
        <LogOut aria-hidden /> Sair
      </Button>
    </div>
  )
}
