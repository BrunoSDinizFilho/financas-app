/**
 * Lê e valida as variáveis de ambiente públicas.
 * Só a URL do projeto e a chave publishable/anon podem existir aqui:
 * tudo que começa com VITE_ vai para o bundle e fica visível no navegador.
 */
function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(
      `Variável de ambiente ${name} não definida. Copie .env.example para .env.local e preencha.`,
    )
  }
  return value.trim()
}

export const env = {
  supabaseUrl: required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL),
  supabaseKey: required(
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  ),
} as const

if (env.supabaseKey.startsWith('sb_secret_')) {
  throw new Error('Chave secreta detectada no frontend. Use a chave publishable.')
}
