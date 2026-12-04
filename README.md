# Finanças — controle de despesas

App web de controle de despesas pessoais (Bruno e esposa).

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui (Radix) · TanStack Query · React Router · React Hook Form + Zod · Recharts · Supabase.

## Rodar localmente

```bash
cp .env.example .env.local   # preencha URL e chave publishable do Supabase
npm install
npm run dev                  # http://localhost:5173
```

> Só a chave **publishable** (ou `anon` legada) vai no frontend. Nunca a `secret`/`service_role`.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos + build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Lint com oxlint |

## Estrutura

```text
src/
  app/          # App, providers (React Query, Toaster) e rotas
  pages/        # Uma página por rota
  features/     # Módulos: auth, expenses, categories, reports, dashboard
                #   cada um com api.ts (Supabase), hooks.ts (React Query), schema.ts (Zod), components/
  components/
    ui/         # Componentes base (padrão shadcn/ui)
    layout/     # AppShell, Sidebar, BottomNav
    charts/     # Wrappers Recharts
    feedback/   # EmptyState, ErrorState, ConfirmDialog
    form/       # CurrencyInput, DatePicker, CategorySelect
  lib/          # supabase, queryClient, money, dates, constants, errors
  types/        # database.types.ts (gerado do schema)
supabase/
  migrations/   # SQL versionado
```

### Regras do código

- **Dinheiro em centavos inteiros** (`lib/money.ts`). Só converte para reais na exibição.
- **Datas `DATE` como string `yyyy-MM-dd`** (`lib/dates.ts`). Nunca `new Date('2026-12-04')`.
- **Só `features/*/api.ts` importa o cliente Supabase.** Componentes usam hooks.
- **Erros passam por `lib/errors.ts`**, que mostra mensagem amigável e esconde o detalhe técnico.
- **Listas fechadas** (forma de pagamento, tipo) em `lib/constants.ts`, espelhando os CHECKs do banco.

## Deploy

Compatível com Vercel (`vercel.json`) e Netlify (`netlify.toml` + `public/_redirects`).
Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` nas variáveis de ambiente do provedor.
