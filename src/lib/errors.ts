/**
 * Traduz erros do Supabase/Postgres em mensagens amigáveis.
 * O detalhe técnico só aparece no console em desenvolvimento.
 */
type MaybePgError = { code?: string; message?: string } | null | undefined

const MESSAGES: Record<string, string> = {
  '23503': 'Este registro está vinculado a outros dados e não pode ser alterado assim.',
  '23505': 'Já existe um registro com esse nome.',
  '23514': 'Algum campo está com valor inválido.',
  '22023': 'Algum valor informado é inválido.',
  P0002: 'Registro não encontrado.',
  PGRST301: 'Sua sessão expirou. Entre novamente.',
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Aguarde alguns minutos.',
  same_password: 'A nova senha precisa ser diferente da atual.',
  weak_password: 'Senha fraca. Use mais caracteres, letras e números.',
  user_banned: 'Acesso bloqueado. Fale com o administrador.',
}

export class AppError extends Error {
  readonly code?: string
  constructor(message: string, code?: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
  }
}

export function toAppError(error: unknown, fallback = 'Não foi possível concluir. Tente novamente.'): AppError {
  if (error instanceof AppError) return error
  const e = error as MaybePgError
  if (import.meta.env.DEV) console.error('[supabase]', error)
  if (e?.message?.includes('Failed to fetch')) {
    return new AppError('Sem conexão com o servidor. Verifique sua internet.', 'network')
  }
  const friendly = e?.code ? MESSAGES[e.code] : undefined
  return new AppError(friendly ?? fallback, e?.code)
}

/** Para uso em toasts/estados de erro. */
export function errorMessage(error: unknown): string {
  return toAppError(error).message
}
