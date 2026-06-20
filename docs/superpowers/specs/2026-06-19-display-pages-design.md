# Display and Debug Pages Design

## Goal

Replace the Memory, Habits, Automations, Integrations, and Settings placeholders
with useful MVP surfaces. These pages primarily display state produced through
chat-driven workflows and expose enough metadata to inspect the future backend
records.

Direct domain mutations remain out of scope. Settings may change the local
theme preference; other backend-affecting settings are concept-only and
read-only.

## Shared Experience

The five pages use the existing PATCH.AI shell and design system. They share:

- A focused page header with a domain icon, title, and short description.
- A compact summary strip for the most useful counts or status.
- Open list and section layouts instead of dense dashboard card grids.
- Small semantic status badges.
- Native accessible disclosure controls for debug metadata.
- Typed, domain-owned dummy records rather than markup-local sample objects.
- Empty, loading, malformed-data, and error display states.
- Responsive layouts that stack metadata without horizontal scrolling.

Debug disclosures show relevant identifiers, timestamps, source references,
metadata, and errors while keeping the default view product-focused.

## Memory

The Memory page displays saved personal context grouped by category.

Each record includes:

- `id`, `userId`, `content`, `category`, and `source`
- Optional external source, reference ID, and URL
- Confidence, created/updated timestamps, and last-used timestamp
- Optional metadata

The default row shows the memory content, category, source, confidence, and
last-used date. Debug details expose record identifiers and timestamps.

No add, edit, or delete controls appear. A note explains that memories are
managed through chat for this MVP.

## Habits

The Habits page displays active and paused routines.

Each habit includes:

- `id`, `userId`, `title`, description, frequency, and status
- Current streak and completion summary
- Created/updated timestamps and optional metadata
- Recent check-ins with ID, timestamp, status, and optional note

The default row emphasizes title, cadence, status, streak, and recent
completion. Debug details expose IDs, timestamps, metadata, and recent
check-in records.

No check-in, pause, archive, create, or edit controls appear.

## Automations

The Automations page displays scheduled assistant workflows and recent health.

Each automation includes:

- `id`, `userId`, title, prompt summary, schedule, and status
- Last and next run timestamps
- Integration context and created/updated timestamps
- Latest run with ID, status, start/end timestamps, output summary, and error

Rows emphasize schedule, enabled state, next run, and latest result. Failed
runs use restrained error styling and expose their error in debug details.

No pause, enable, run-now, create, or edit controls appear.

## Integrations

The Integrations page displays Google Calendar, Notion, and MCP connections.

Each connection includes:

- `id`, `userId`, provider, status, scopes, and optional expiry
- Created/updated and last-sync timestamps
- Connected resource summaries
- Recent read/search/execute action logs with status and optional error

The default connection section shows provider identity, connection status,
last sync, scopes, and resource count. Debug details expose IDs, resources,
timestamps, and recent action logs.

No connect, disconnect, refresh, or permission mutation controls appear. Chat
remains the future control surface.

## Settings

Settings is intentionally minimal:

- A functional `light`, `dark`, and `system` theme selector backed by the
  existing theme provider and persisted through `next-themes`.
- Read-only assistant identity showing the fixed name `Patch`.
- Read-only mock account and timezone information.
- Read-only permission-policy summaries for memory, integrations, and tool
  execution.

No assistant renaming, account editing, timezone editing, or backend writes are
implemented. Any future setting that requires persistence is represented as
display-only concept data.

## Architecture and Data Flow

Each domain owns its types, dummy data, and page components under
`src/features/{domain}`. Route files remain thin composition entrypoints.

Dummy records mirror the documented Supabase table outlines and add only
display-derived fields needed for this frontend phase. Components receive typed
records and do not depend on raw database or MCP response shapes.

Shared display primitives belong under `src/shared/components` only when used
by multiple domains. Domain-specific rows and summaries stay within their
feature.

The eventual backend replacement should preserve page component inputs:

```txt
typed dummy records
→ domain page component

later:

Supabase/integration service result
→ domain mapper or validator
→ same domain page component
```

## Error Handling

- Invalid or unavailable payloads show a domain-specific unavailable state.
- Empty arrays show a useful empty state rather than an empty frame.
- Individual malformed records may be omitted with a visible warning count.
- Failed automation runs and integration actions remain visible and expose
  their error details.
- Debug values use safe text rendering; raw HTML is never rendered.

## Testing and Acceptance

Automated tests cover:

- Each route rendering its domain heading and representative dummy records.
- Typed data helpers and important status/category groupings.
- Expandable debug disclosures and accessible labels.
- Memory categories and confidence/source display.
- Habit active/paused state and recent check-in display.
- Automation next/last run and failed-run presentation.
- Integration connection states, resources, and action logs.
- Theme selector behavior for light, dark, and system.
- Shared empty, warning, and unavailable states.

Final verification includes the complete test suite, lint, typecheck, production
build, and browser checks for all five routes at desktop and mobile widths in
light and dark themes.

