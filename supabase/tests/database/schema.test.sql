do $test$
declare
  expected_tables constant text[] := array[
    'users', 'tasks', 'memories', 'habits', 'habit_checkins',
    'automations', 'automation_runs', 'conversations', 'messages',
    'agent_runs', 'tool_calls', 'integration_connections',
    'integration_resources', 'integration_action_logs'
  ];
  owner_id constant uuid := '10000000-0000-4000-8000-000000000001';
  other_id constant uuid := '20000000-0000-4000-8000-000000000002';
  visible_count integer;
begin
  if (
    select count(*)
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relname = any(expected_tables)
  ) <> cardinality(expected_tables) then
    raise exception 'Expected all PATCH.AI tables to exist';
  end if;

  if (
    select count(*)
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relname = any(expected_tables)
      and c.relrowsecurity
  ) <> cardinality(expected_tables) then
    raise exception 'Expected RLS on all PATCH.AI tables';
  end if;

  if (
    select count(*)
    from pg_policies
    where schemaname = 'public'
      and tablename = any(expected_tables)
  ) <> 54 then
    raise exception 'Expected 54 ownership policies';
  end if;

  if has_column_privilege(
    'authenticated',
    'public.integration_connections',
    'access_token_encrypted',
    'select'
  ) or has_column_privilege(
    'authenticated',
    'public.integration_connections',
    'refresh_token_encrypted',
    'select'
  ) then
    raise exception 'Authenticated clients can read integration token columns';
  end if;

  if not has_column_privilege(
    'authenticated',
    'public.integration_connections',
    'provider',
    'select'
  ) then
    raise exception 'Authenticated clients cannot read safe integration columns';
  end if;

  insert into auth.users (id, email)
  values
    (owner_id, 'schema-owner@patch.test'),
    (other_id, 'schema-other@patch.test');

  perform set_config('request.jwt.claim.sub', owner_id::text, true);
  execute 'set local role authenticated';

  insert into public.tasks (user_id, title)
  values (owner_id, 'Owner-visible task');

  select count(*) into visible_count
  from public.tasks
  where user_id = owner_id;

  if visible_count <> 1 then
    raise exception 'Owner could not read their task';
  end if;

  perform set_config('request.jwt.claim.sub', other_id::text, true);

  select count(*) into visible_count
  from public.tasks
  where user_id = owner_id;

  if visible_count <> 0 then
    raise exception 'Cross-user task read bypassed RLS';
  end if;

  begin
    insert into public.tasks (user_id, title)
    values (owner_id, 'Forbidden cross-user task');
    raise exception 'Cross-user task insert unexpectedly succeeded';
  exception
    when insufficient_privilege then
      null;
  end;

  execute 'reset role';
  delete from auth.users where id in (owner_id, other_id);
end;
$test$;
