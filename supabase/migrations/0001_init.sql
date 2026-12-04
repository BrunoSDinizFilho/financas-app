-- =========================================================
-- 0001_init.sql  |  App de controle de despesas
--
-- Decisão do Bruno (2026-12-04): SEM RLS.
-- Dois usuários (casal) compartilham todos os dados.
-- Proteção mínima: só o papel `authenticated` tem privilégios nas
-- tabelas (o papel `anon`, usado sem login, não acessa nada) e o
-- cadastro público fica desligado no painel do Supabase.
-- =========================================================

-- Atualiza updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------
-- CATEGORIES (compartilhadas)
-- ---------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  color       text,
  created_by  uuid default auth.uid() references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint categories_name_len  check (char_length(btrim(name)) between 1 and 50),
  constraint categories_color_hex check (color is null or color ~ '^#[0-9A-Fa-f]{6}$')
);

create unique index categories_name_uk on public.categories (lower(btrim(name)));

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------
-- EXPENSES (compartilhadas; created_by registra quem lançou)
-- ---------------------------------------------------------
create table public.expenses (
  id              uuid primary key default gen_random_uuid(),
  description     text not null,
  amount_cents    bigint not null,
  category_id     uuid not null references public.categories (id) on delete restrict,
  payment_method  text not null,
  expense_type    text not null,
  expense_date    date not null,
  notes           text,
  created_by      uuid default auth.uid() references auth.users (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint expenses_description_len check (char_length(btrim(description)) between 1 and 120),
  constraint expenses_amount_valid    check (amount_cents > 0 and amount_cents < 10000000000),
  constraint expenses_payment_method  check (payment_method in
    ('pix','credito','debito','dinheiro','boleto','transferencia','outros')),
  constraint expenses_type            check (expense_type in ('fixa','variavel')),
  constraint expenses_notes_len       check (notes is null or char_length(notes) <= 500),
  constraint expenses_date_min        check (expense_date >= date '2000-01-01')
);

create index expenses_date_idx          on public.expenses (expense_date desc);
create index expenses_category_date_idx on public.expenses (category_id, expense_date);

create trigger expenses_set_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------
-- Privilégios: sem login, nada. Logado, tudo.
-- ---------------------------------------------------------
revoke all on public.categories, public.expenses from anon, public;
grant select, insert, update, delete on public.categories, public.expenses to authenticated;

-- ---------------------------------------------------------
-- Categorias iniciais (uma vez, compartilhadas)
-- ---------------------------------------------------------
insert into public.categories (name, color, created_by) values
  ('Moradia',           '#2563EB', null),
  ('Alimentação',       '#16A34A', null),
  ('Transporte',        '#0891B2', null),
  ('Saúde',             '#DC2626', null),
  ('Educação',          '#7C3AED', null),
  ('Lazer',             '#EA580C', null),
  ('Compras',           '#DB2777', null),
  ('Assinaturas',       '#4F46E5', null),
  ('Contas e serviços', '#0D9488', null),
  ('Outros',            '#64748B', null)
on conflict do nothing;

-- ---------------------------------------------------------
-- Relatório: total e quantidade por mês (meses vazios = 0)
-- p_end é EXCLUSIVO: [p_start, p_end)
-- ---------------------------------------------------------
create or replace function public.report_monthly(p_start date, p_end date)
returns table (month date, total_cents bigint, expense_count bigint)
language sql stable security invoker
set search_path = ''
as $$
  with months as (
    select generate_series(
             date_trunc('month', p_start::timestamp),
             date_trunc('month', (p_end - 1)::timestamp),
             interval '1 month')::date as month
  )
  select m.month,
         coalesce(sum(e.amount_cents), 0)::bigint,
         count(e.id)
  from months m
  left join public.expenses e
         on e.expense_date >= greatest(m.month, p_start)
        and e.expense_date <  least((m.month + interval '1 month')::date, p_end)
  group by m.month
  order by m.month;
$$;

-- ---------------------------------------------------------
-- Relatório: quebras por categoria, forma de pagamento e tipo
-- ---------------------------------------------------------
create or replace function public.report_breakdown(p_start date, p_end date)
returns table (dimension text, key text, label text, color text,
               total_cents bigint, expense_count bigint)
language sql stable security invoker
set search_path = ''
as $$
  with base as (
    select e.amount_cents, e.category_id, e.payment_method, e.expense_type
    from public.expenses e
    where e.expense_date >= p_start and e.expense_date < p_end
  )
  select 'category', c.id::text, c.name, c.color,
         sum(b.amount_cents)::bigint, count(*)
  from base b join public.categories c on c.id = b.category_id
  group by c.id, c.name, c.color
  union all
  select 'payment_method', b.payment_method, null, null,
         sum(b.amount_cents)::bigint, count(*)
  from base b group by b.payment_method
  union all
  select 'expense_type', b.expense_type, null, null,
         sum(b.amount_cents)::bigint, count(*)
  from base b group by b.expense_type
  order by 1, 5 desc;
$$;

-- ---------------------------------------------------------
-- Listagem com filtros, ordenação, paginação e totais do filtro
-- ---------------------------------------------------------
create or replace function public.search_expenses(
  p_start            date    default null,
  p_end              date    default null,   -- exclusivo
  p_search           text    default null,
  p_category_ids     uuid[]  default null,
  p_payment_methods  text[]  default null,
  p_expense_type     text    default null,
  p_sort             text    default 'date_desc', -- date_desc|date_asc|amount_desc|amount_asc
  p_limit            int     default 50,
  p_offset           int     default 0
)
returns table (
  id uuid, description text, amount_cents bigint,
  category_id uuid, category_name text, category_color text,
  payment_method text, expense_type text, expense_date date, notes text,
  created_by uuid, created_at timestamptz,
  total_count bigint, total_amount_cents bigint
)
language sql stable security invoker
set search_path = ''
as $$
  select e.id, e.description, e.amount_cents,
         e.category_id, c.name, c.color,
         e.payment_method, e.expense_type, e.expense_date, e.notes,
         e.created_by, e.created_at,
         count(*) over (),
         sum(e.amount_cents) over ()::bigint
  from public.expenses e
  join public.categories c on c.id = e.category_id
  where (p_start is null or e.expense_date >= p_start)
    and (p_end   is null or e.expense_date <  p_end)
    and (p_search is null or e.description ilike
          '%' || replace(replace(replace(p_search, '\', '\\'), '%', '\%'), '_', '\_') || '%')
    and (p_category_ids    is null or e.category_id    = any (p_category_ids))
    and (p_payment_methods is null or e.payment_method = any (p_payment_methods))
    and (p_expense_type    is null or e.expense_type   = p_expense_type)
  order by
    case when p_sort = 'date_asc'    then e.expense_date end asc,
    case when p_sort = 'amount_desc' then e.amount_cents end desc,
    case when p_sort = 'amount_asc'  then e.amount_cents end asc,
    e.expense_date desc,
    e.created_at desc
  limit  least(greatest(p_limit, 1), 200)
  offset greatest(p_offset, 0);
$$;

-- ---------------------------------------------------------
-- Excluir categoria, opcionalmente reatribuindo lançamentos
-- ---------------------------------------------------------
create or replace function public.delete_category(
  p_category_id uuid,
  p_reassign_to uuid default null
)
returns void
language plpgsql security invoker
set search_path = ''
as $$
begin
  if p_reassign_to is not null then
    if p_reassign_to = p_category_id then
      raise exception 'A categoria de destino deve ser diferente' using errcode = '22023';
    end if;
    update public.expenses
       set category_id = p_reassign_to
     where category_id = p_category_id;
  end if;

  delete from public.categories where id = p_category_id;
  if not found then
    raise exception 'Categoria não encontrada' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.report_monthly(date, date)   from public, anon;
revoke execute on function public.report_breakdown(date, date) from public, anon;
revoke execute on function public.search_expenses(date, date, text, uuid[], text[], text, text, int, int) from public, anon;
revoke execute on function public.delete_category(uuid, uuid)  from public, anon;
grant  execute on function public.report_monthly(date, date)   to authenticated;
grant  execute on function public.report_breakdown(date, date) to authenticated;
grant  execute on function public.search_expenses(date, date, text, uuid[], text[], text, text, int, int) to authenticated;
grant  execute on function public.delete_category(uuid, uuid)  to authenticated;
