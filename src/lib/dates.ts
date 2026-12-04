import { addMonths, format, isValid, parse, startOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/**
 * O banco usa DATE ("2026-12-04"). Nunca usar new Date("2026-12-04"):
 * o JS interpreta como UTC e no Brasil vira 03/12 às 21h.
 * Estas funções sempre trabalham em horário local.
 */
const ISO = 'yyyy-MM-dd'

export function parseISODate(iso: string): Date {
  return parse(iso, ISO, new Date())
}

export function toISODate(date: Date): string {
  return format(date, ISO)
}

export function todayISO(): string {
  return toISODate(new Date())
}

/** "2026-12-04" -> "04/12/2026" */
export function formatDateBR(iso: string): string {
  return format(parseISODate(iso), 'dd/MM/yyyy')
}

/** "04/12/2026" -> "2026-12-04" ou null se inválida */
export function parseDateBR(value: string): string | null {
  const date = parse(value, 'dd/MM/yyyy', new Date())
  return isValid(date) ? toISODate(date) : null
}

/** Date -> "Dezembro de 2026" */
export function formatMonthYear(date: Date): string {
  const s = format(date, "MMMM 'de' yyyy", { locale: ptBR })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Date -> "dez/26" (eixos de gráfico) */
export function formatMonthShort(date: Date): string {
  return format(date, 'MMM/yy', { locale: ptBR }).replace('.', '')
}

export type DateRange = { start: string; end: string } // end EXCLUSIVO

/** Intervalo [1º dia do mês, 1º dia do mês seguinte) */
export function monthRange(date: Date): DateRange {
  const start = startOfMonth(date)
  return { start: toISODate(start), end: toISODate(addMonths(start, 1)) }
}

/** Últimos N meses terminando no mês de referência (inclusive). */
export function lastMonthsRange(reference: Date, months: number): DateRange {
  const endMonth = startOfMonth(reference)
  return {
    start: toISODate(addMonths(endMonth, -(months - 1))),
    end: toISODate(addMonths(endMonth, 1)),
  }
}

/** "2026-12" (parâmetro de URL) -> Date no dia 1, ou null */
export function parseMonthParam(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null
  const date = parse(`${value}-01`, ISO, new Date())
  return isValid(date) ? date : null
}

export function toMonthParam(date: Date): string {
  return format(date, 'yyyy-MM')
}
