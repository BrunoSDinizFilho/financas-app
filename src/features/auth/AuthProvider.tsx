import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { getSession, onAuthChange } from './api'
import { AuthContext, type AuthState } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<AuthState>({ session: null, user: null, loading: true, recovering: false })

  useEffect(() => {
    let active = true

    getSession()
      .then((session) => {
        if (active) setState((s) => ({ ...s, session, user: session?.user ?? null, loading: false }))
      })
      .catch(() => {
        if (active) setState((s) => ({ ...s, loading: false }))
      })

    const unsubscribe = onAuthChange((event, session) => {
      if (event === 'SIGNED_OUT') queryClient.clear() // nada do usuário anterior fica em cache
      setState((s) => ({
        session,
        user: session?.user ?? null,
        loading: false,
        recovering: event === 'PASSWORD_RECOVERY' ? true : event === 'USER_UPDATED' ? false : s.recovering,
      }))
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [queryClient])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}
