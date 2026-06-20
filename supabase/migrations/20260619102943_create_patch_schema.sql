create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_email_not_empty check (btrim(email) <> ''),
  constraint users_name_not_empty check (name is null or btrim(name) <> '')
);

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
  constraint tasks_status_valid check (status in ('open', 'in_progress', 'completed', 'cancelled')),
  constraint tasks_priority_valid check (priority in ('low', 'medium', 'high', 'urgent')),
  constraint tasks_metadata_object check (jsonb_typeof(metadata) = 'object'),
  unique (id, user_id)
);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  category text not null default 'other',
  source text not null default 'user',
  confidence double precision not null default 1,
  external_source text,
  external_ref_id text,
  external_url text,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint memories_content_not_empty check (btrim(content) <> ''),
  constraint memories_category_valid check (category in ('preference', 'project', 'habit', 'personal_context', 'instruction', 'other')),
  constraint memories_source_valid check (source in ('user', 'assistant', 'integration', 'import')),
  constraint memories_confidence_valid check (confidence >= 0 and confidence <= 1),
  constraint memories_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text,
  frequency text not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint habits_title_not_empty check (btrim(title) <> ''),
  constraint habits_frequency_not_empty check (btrim(frequency) <> ''),
  constraint habits_status_valid check (status in ('active', 'paused', 'archived')),
  constraint habits_metadata_object check (jsonb_typeof(metadata) = 'object'),
  unique (id, user_id)
);

create table public.habit_checkins (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null,
  user_id uuid not null references public.users(id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  status text not null default 'completed',
  note text,
  created_at timestamptz not null default now(),
  constraint habit_checkins_status_valid check (status in ('completed', 'skipped')),
  constraint habit_checkins_habit_owner_fkey foreign key (habit_id, user_id)
    references public.habits(id, user_id) on delete cascade
);

create table public.automations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  prompt text not null,
  schedule text not null,
  status text not null default 'active',
  last_run_at timestamptz,
  next_run_at timestamptz,
  integration_context text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint automations_title_not_empty check (btrim(title) <> ''),
  constraint automations_prompt_not_empty check (btrim(prompt) <> ''),
  constraint automations_schedule_not_empty check (btrim(schedule) <> ''),
  constraint automations_status_valid check (status in ('active', 'paused', 'disabled')),
  constraint automations_metadata_object check (jsonb_typeof(metadata) = 'object'),
  unique (id, user_id)
);

create table public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid not null,
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  output text,
  error text,
  metadata jsonb not null default '{}'::jsonb,
  constraint automation_runs_status_valid check (status in ('running', 'success', 'failed', 'skipped')),
  constraint automation_runs_time_valid check (finished_at is null or finished_at >= started_at),
  constraint automation_runs_metadata_object check (jsonb_typeof(metadata) = 'object'),
  constraint automation_runs_automation_owner_fkey foreign key (automation_id, user_id)
    references public.automations(id, user_id) on delete cascade
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint conversations_title_not_empty check (title is null or btrim(title) <> ''),
  constraint conversations_metadata_object check (jsonb_typeof(metadata) = 'object'),
  unique (id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint messages_role_valid check (role in ('user', 'assistant', 'system', 'tool')),
  constraint messages_content_not_empty check (btrim(content) <> ''),
  constraint messages_metadata_object check (jsonb_typeof(metadata) = 'object'),
  constraint messages_conversation_owner_fkey foreign key (conversation_id, user_id)
    references public.conversations(id, user_id) on delete cascade,
  unique (id, user_id)
);

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  conversation_id uuid,
  message_id uuid,
  status text not null default 'running',
  model_provider text,
  model_name text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  input_summary text,
  output_summary text,
  error text,
  metadata jsonb not null default '{}'::jsonb,
  constraint agent_runs_status_valid check (status in ('queued', 'running', 'success', 'failed', 'cancelled')),
  constraint agent_runs_time_valid check (finished_at is null or finished_at >= started_at),
  constraint agent_runs_metadata_object check (jsonb_typeof(metadata) = 'object'),
  constraint agent_runs_conversation_owner_fkey foreign key (conversation_id, user_id)
    references public.conversations(id, user_id) on delete set null,
  constraint agent_runs_message_owner_fkey foreign key (message_id, user_id)
    references public.messages(id, user_id) on delete set null,
  unique (id, user_id)
);

create table public.tool_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  agent_run_id uuid not null,
  tool_name text not null,
  tool_input jsonb not null default '{}'::jsonb,
  tool_output jsonb,
  status text not null default 'running',
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  error text,
  metadata jsonb not null default '{}'::jsonb,
  constraint tool_calls_name_not_empty check (btrim(tool_name) <> ''),
  constraint tool_calls_status_valid check (status in ('queued', 'running', 'success', 'failed', 'cancelled')),
  constraint tool_calls_time_valid check (finished_at is null or finished_at >= started_at),
  constraint tool_calls_input_object check (jsonb_typeof(tool_input) = 'object'),
  constraint tool_calls_metadata_object check (jsonb_typeof(metadata) = 'object'),
  constraint tool_calls_agent_run_owner_fkey foreign key (agent_run_id, user_id)
    references public.agent_runs(id, user_id) on delete cascade
);

create table public.integration_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  provider text not null,
  status text not null default 'disconnected',
  scopes text[] not null default '{}'::text[],
  access_token_encrypted text,
  refresh_token_encrypted text,
  expires_at timestamptz,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint integration_connections_provider_valid check (provider in ('google_calendar', 'notion', 'mcp')),
  constraint integration_connections_status_valid check (status in ('connected', 'disconnected', 'expired', 'revoked', 'error')),
  constraint integration_connections_metadata_object check (jsonb_typeof(metadata) = 'object'),
  unique (user_id, provider),
  unique (id, user_id)
);

create table public.integration_resources (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null,
  user_id uuid not null references public.users(id) on delete cascade,
  provider text not null,
  resource_type text not null,
  external_id text not null,
  title text not null,
  url text,
  last_synced_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint integration_resources_provider_valid check (provider in ('google_calendar', 'notion', 'mcp')),
  constraint integration_resources_type_not_empty check (btrim(resource_type) <> ''),
  constraint integration_resources_external_id_not_empty check (btrim(external_id) <> ''),
  constraint integration_resources_title_not_empty check (btrim(title) <> ''),
  constraint integration_resources_metadata_object check (jsonb_typeof(metadata) = 'object'),
  constraint integration_resources_connection_owner_fkey foreign key (connection_id, user_id)
    references public.integration_connections(id, user_id) on delete cascade,
  unique (connection_id, resource_type, external_id),
  unique (id, user_id)
);

create table public.integration_action_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  connection_id uuid,
  provider text not null,
  action_type text not null,
  resource_type text,
  resource_id uuid,
  status text not null,
  input_summary text,
  output_summary text,
  error text,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint integration_action_logs_provider_valid check (provider in ('google_calendar', 'notion', 'mcp')),
  constraint integration_action_logs_action_valid check (action_type in ('read', 'search', 'create', 'update', 'delete', 'execute')),
  constraint integration_action_logs_status_valid check (status in ('success', 'failed')),
  constraint integration_action_logs_metadata_object check (jsonb_typeof(metadata) = 'object'),
  constraint integration_action_logs_connection_owner_fkey foreign key (connection_id, user_id)
    references public.integration_connections(id, user_id) on delete set null,
  constraint integration_action_logs_resource_owner_fkey foreign key (resource_id, user_id)
    references public.integration_resources(id, user_id) on delete set null
);

create index tasks_user_status_idx on public.tasks (user_id, status);
create index tasks_user_due_at_idx on public.tasks (user_id, due_at) where due_at is not null;
create index memories_user_category_idx on public.memories (user_id, category);
create index memories_user_updated_at_idx on public.memories (user_id, updated_at desc);
create index habit_checkins_user_habit_date_idx on public.habit_checkins (user_id, habit_id, checked_in_at desc);
create index habits_user_status_idx on public.habits (user_id, status);
create index automations_user_status_idx on public.automations (user_id, status);
create index automations_due_idx on public.automations (next_run_at) where status = 'active' and next_run_at is not null;
create index automation_runs_user_automation_started_idx on public.automation_runs (user_id, automation_id, started_at desc);
create index conversations_user_updated_idx on public.conversations (user_id, updated_at desc);
create index messages_user_conversation_created_idx on public.messages (user_id, conversation_id, created_at);
create index agent_runs_user_started_idx on public.agent_runs (user_id, started_at desc);
create index agent_runs_conversation_idx on public.agent_runs (conversation_id, started_at desc) where conversation_id is not null;
create index tool_calls_user_run_started_idx on public.tool_calls (user_id, agent_run_id, started_at);
create index integration_connections_user_status_idx on public.integration_connections (user_id, status);
create index integration_resources_user_provider_idx on public.integration_resources (user_id, provider);
create index integration_resources_external_idx on public.integration_resources (provider, resource_type, external_id);
create index integration_action_logs_user_created_idx on public.integration_action_logs (user_id, created_at desc);
create index integration_action_logs_connection_idx on public.integration_action_logs (connection_id, created_at desc) where connection_id is not null;

create trigger users_set_updated_at before update on public.users
for each row execute function private.set_updated_at();
create trigger tasks_set_updated_at before update on public.tasks
for each row execute function private.set_updated_at();
create trigger memories_set_updated_at before update on public.memories
for each row execute function private.set_updated_at();
create trigger habits_set_updated_at before update on public.habits
for each row execute function private.set_updated_at();
create trigger automations_set_updated_at before update on public.automations
for each row execute function private.set_updated_at();
create trigger conversations_set_updated_at before update on public.conversations
for each row execute function private.set_updated_at();
create trigger integration_connections_set_updated_at before update on public.integration_connections
for each row execute function private.set_updated_at();
create trigger integration_resources_set_updated_at before update on public.integration_resources
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email, name)
  values (
    new.id,
    coalesce(new.email, new.id::text || '@unknown.local'),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert or update of email on auth.users
for each row execute function private.handle_new_user();

insert into public.users (id, email, name)
select
  id,
  coalesce(email, id::text || '@unknown.local'),
  nullif(btrim(coalesce(raw_user_meta_data ->> 'name', raw_user_meta_data ->> 'full_name', '')), '')
from auth.users
on conflict (id) do update set email = excluded.email;

alter table public.users enable row level security;
alter table public.tasks enable row level security;
alter table public.memories enable row level security;
alter table public.habits enable row level security;
alter table public.habit_checkins enable row level security;
alter table public.automations enable row level security;
alter table public.automation_runs enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.agent_runs enable row level security;
alter table public.tool_calls enable row level security;
alter table public.integration_connections enable row level security;
alter table public.integration_resources enable row level security;
alter table public.integration_action_logs enable row level security;

create policy "users_select_own" on public.users
for select to authenticated using ((select auth.uid()) = id);
create policy "users_update_own" on public.users
for update to authenticated using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "tasks_select_own" on public.tasks
for select to authenticated using ((select auth.uid()) = user_id);
create policy "tasks_insert_own" on public.tasks
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "tasks_update_own" on public.tasks
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "tasks_delete_own" on public.tasks
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "memories_select_own" on public.memories
for select to authenticated using ((select auth.uid()) = user_id);
create policy "memories_insert_own" on public.memories
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "memories_update_own" on public.memories
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "memories_delete_own" on public.memories
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "habits_select_own" on public.habits
for select to authenticated using ((select auth.uid()) = user_id);
create policy "habits_insert_own" on public.habits
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "habits_update_own" on public.habits
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "habits_delete_own" on public.habits
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "habit_checkins_select_own" on public.habit_checkins
for select to authenticated using ((select auth.uid()) = user_id);
create policy "habit_checkins_insert_own" on public.habit_checkins
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.habits
    where habits.id = habit_id and habits.user_id = (select auth.uid())
  )
);
create policy "habit_checkins_update_own" on public.habit_checkins
for update to authenticated using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.habits
    where habits.id = habit_id and habits.user_id = (select auth.uid())
  )
);
create policy "habit_checkins_delete_own" on public.habit_checkins
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "automations_select_own" on public.automations
for select to authenticated using ((select auth.uid()) = user_id);
create policy "automations_insert_own" on public.automations
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "automations_update_own" on public.automations
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "automations_delete_own" on public.automations
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "automation_runs_select_own" on public.automation_runs
for select to authenticated using ((select auth.uid()) = user_id);
create policy "automation_runs_insert_own" on public.automation_runs
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.automations
    where automations.id = automation_id and automations.user_id = (select auth.uid())
  )
);
create policy "automation_runs_update_own" on public.automation_runs
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "automation_runs_delete_own" on public.automation_runs
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "conversations_select_own" on public.conversations
for select to authenticated using ((select auth.uid()) = user_id);
create policy "conversations_insert_own" on public.conversations
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "conversations_update_own" on public.conversations
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "conversations_delete_own" on public.conversations
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "messages_select_own" on public.messages
for select to authenticated using ((select auth.uid()) = user_id);
create policy "messages_insert_own" on public.messages
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.conversations
    where conversations.id = conversation_id and conversations.user_id = (select auth.uid())
  )
);
create policy "messages_update_own" on public.messages
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "messages_delete_own" on public.messages
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "agent_runs_select_own" on public.agent_runs
for select to authenticated using ((select auth.uid()) = user_id);
create policy "agent_runs_insert_own" on public.agent_runs
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "agent_runs_update_own" on public.agent_runs
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "agent_runs_delete_own" on public.agent_runs
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "tool_calls_select_own" on public.tool_calls
for select to authenticated using ((select auth.uid()) = user_id);
create policy "tool_calls_insert_own" on public.tool_calls
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.agent_runs
    where agent_runs.id = agent_run_id and agent_runs.user_id = (select auth.uid())
  )
);
create policy "tool_calls_update_own" on public.tool_calls
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "tool_calls_delete_own" on public.tool_calls
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "integration_connections_select_own" on public.integration_connections
for select to authenticated using ((select auth.uid()) = user_id);
create policy "integration_connections_insert_own" on public.integration_connections
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "integration_connections_update_own" on public.integration_connections
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "integration_connections_delete_own" on public.integration_connections
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "integration_resources_select_own" on public.integration_resources
for select to authenticated using ((select auth.uid()) = user_id);
create policy "integration_resources_insert_own" on public.integration_resources
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.integration_connections
    where integration_connections.id = connection_id
      and integration_connections.user_id = (select auth.uid())
  )
);
create policy "integration_resources_update_own" on public.integration_resources
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "integration_resources_delete_own" on public.integration_resources
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "integration_action_logs_select_own" on public.integration_action_logs
for select to authenticated using ((select auth.uid()) = user_id);
create policy "integration_action_logs_insert_own" on public.integration_action_logs
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "integration_action_logs_update_own" on public.integration_action_logs
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "integration_action_logs_delete_own" on public.integration_action_logs
for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

grant select, update on public.users to authenticated;
grant select, insert, update, delete on
  public.tasks,
  public.memories,
  public.habits,
  public.habit_checkins,
  public.automations,
  public.automation_runs,
  public.conversations,
  public.messages,
  public.agent_runs,
  public.tool_calls,
  public.integration_resources,
  public.integration_action_logs
to authenticated;

grant select (
  id, user_id, provider, status, scopes, expires_at, last_synced_at,
  created_at, updated_at, metadata
) on public.integration_connections to authenticated;
grant insert (
  id, user_id, provider, status, scopes, expires_at, last_synced_at, metadata
) on public.integration_connections to authenticated;
grant update (
  provider, status, scopes, expires_at, last_synced_at, metadata
) on public.integration_connections to authenticated;
grant delete on public.integration_connections to authenticated;
