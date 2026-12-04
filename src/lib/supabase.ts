import { createClient } from '@supabase/supabase-js'
import { env } from './env'

/**
 * Cliente único do Supabase. Só os arquivos features/<módulo>/api.ts devem importá-lo.
 * A tipagem do banco (Database) entra na Etapa 2, gerada a partir do schema real.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
