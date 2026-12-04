import { useState } from 'react'

/** "Hoje" fixado na montagem: mantém a renderização pura e estável. */
export function useToday(): Date {
  const [today] = useState(() => new Date())
  return today
}
