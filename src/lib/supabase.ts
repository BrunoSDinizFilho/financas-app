import { createClient } from '@supabase/supabase-js'
import { env } from './env'
import type { Database } from '@/types/database.types'

/**
 * Cliente único do Supabase. Só os arquivos features/<módulo>/api.ts devem importá-lo.
 * Tipado com o schema real (src/types/database.types.ts), gerado do projeto financas-app.
 */
export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
