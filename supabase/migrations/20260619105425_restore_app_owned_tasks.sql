create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'open',
  priority text not null default 'medium',
  due_at timestamptz,
  completed_at timestamptz,
  external_source text,
  external_ref_id text,
  external_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint tasks_title_not_empty check (btrim(title) <> ''),
  constraint tasks_status_valid check (
    status in ('open', 'in_progress', 'completed', 'cancelled')
  ),
  constraint tasks_priority_valid check (
    priority in ('low', 'medium', 'high', 'urgent')
  ),
  constraint tasks_metadata_object check (jsonb_typeof(metadata) = 'object'),
  unique (id, user_id)
);

create index tasks_user_status_idx on public.tasks (user_id, status);
create index tasks_user_due_at_idx
  on public.tasks (user_id, due_at)
  where due_at is not null;

create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function private.set_updated_at();

alter table public.tasks enable row level security;

create policy "tasks_select_own" on public.tasks
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "tasks_insert_own" on public.tasks
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "tasks_update_own" on public.tasks
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "tasks_delete_own" on public.tasks
for delete to authenticated
using ((select auth.uid()) = user_id);

revoke all on public.tasks from anon;
grant select, insert, update, delete on public.tasks to authenticated;
