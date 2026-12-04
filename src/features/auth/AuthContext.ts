import type { Session, User } from '@supabase/supabase-js'
import { createContext } from 'react'

export type AuthState = {
  session: Session | null
  user: User | null
  /** true até a primeira leitura da sessão terminar */
  loading: boolean
  /** true quando o usuário chegou pelo link de redefinição de senha */
  recovering: boolean
}

export const AuthContext = createContext<AuthState | null>(null)
