import { createBrowserRouter } from 'react-router'
import { StyleGuidePage } from '@/pages/StyleGuidePage'

/**
 * Etapa 1: só o guia visual.
 * Etapa 2 adiciona /login e as rotas protegidas; Etapa 3 o layout e as telas.
 */
export const router = createBrowserRouter([
  { path: '/', element: <StyleGuidePage /> },
  { path: '*', element: <StyleGuidePage /> },
])
