import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Brand } from './Brand'

type AuthLayoutProps = { title: string; description?: string; children: ReactNode }

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-10">
      <Brand className="mb-8 text-lg" />
      <Card className="w-full max-w-sm gap-6 px-6 py-7">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {children}
      </Card>
    </main>
  )
}
