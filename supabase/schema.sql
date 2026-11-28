-- EQ Planner · banco no Supabase
-- Rode este arquivo uma vez em: Supabase → SQL Editor → New query → Run.

-- 1) Estado pessoal de cada aluno (aulas, notas, faltas, agenda, plano, anotações)
create table if not exists public.planner_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- atualiza updated_at no servidor a cada gravação
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists planner_state_touch on public.planner_state;
create trigger planner_state_touch before insert or update on public.planner_state
for each row execute function public.touch_updated_at();

-- 2) Segurança por linha: cada aluno só enxerga e altera a própria linha
alter table public.planner_state enable row level security;
drop policy if exists "dono lê"     on public.planner_state;
drop policy if exists "dono insere" on public.planner_state;
drop policy if exists "dono altera" on public.planner_state;
drop policy if exists "dono apaga"  on public.planner_state;
create policy "dono lê"     on public.planner_state for select using (auth.uid() = user_id);
create policy "dono insere" on public.planner_state for insert with check (auth.uid() = user_id);
create policy "dono altera" on public.planner_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "dono apaga"  on public.planner_state for delete using (auth.uid() = user_id);

-- 3) "Excluir minha conta": apaga o usuário e, em cascata, os dados dele
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
