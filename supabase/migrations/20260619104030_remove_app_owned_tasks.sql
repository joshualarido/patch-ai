-- Google Calendar and Google Tasks are the source of truth for agenda items.
-- PATCH.AI stores normalized references and action logs, not duplicate tasks.
drop table if exists public.tasks;
