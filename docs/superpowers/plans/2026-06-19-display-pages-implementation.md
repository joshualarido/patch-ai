# Display and Debug Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build useful MVP Memory, Habits, Automations, Integrations, and Settings pages using typed dummy data shaped for future backend services.

**Architecture:** Add shared display primitives for consistent headers, summary values, status badges, debug disclosures, and page states. Each domain owns its record types, dummy records, and page component; route files remain thin. Settings alone is interactive through `next-themes`.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS, React Icons Heroicons 2, next-themes, Vitest, Testing Library.

---

### Task 1: Shared display primitives

**Files:**
- Create: `src/shared/components/display/feature-page-header.tsx`
- Create: `src/shared/components/display/summary-strip.tsx`
- Create: `src/shared/components/display/status-badge.tsx`
- Create: `src/shared/components/display/debug-details.tsx`
- Create: `src/shared/components/display/display-state.tsx`
- Test: `src/shared/components/display/display-primitives.test.tsx`

- [ ] **Step 1: Write failing tests**

Test that the shared header renders title/description, summary values render as a definition list, debug details expand through a native `details` element, and empty/unavailable states expose accessible headings.

- [ ] **Step 2: Verify red**

Run:

```powershell
npm test -- src/shared/components/display/display-primitives.test.tsx
```

Expected: imports fail because the primitives do not exist.

- [ ] **Step 3: Implement the primitives**

Use focused prop contracts:

```ts
type FeaturePageHeaderProps = {
  title: string;
  description: string;
  icon: IconType;
  tone: "purple" | "green" | "amber" | "indigo" | "slate";
};

type SummaryItem = { label: string; value: string };
type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";
```

`DebugDetails` accepts labeled React nodes and renders them in a compact
definition list. `DisplayState` supports `empty`, `warning`, and `unavailable`.

- [ ] **Step 4: Verify green**

Run the focused shared test and expect all assertions to pass.

### Task 2: Memory page

**Files:**
- Create: `src/features/memory/types/memory-record.ts`
- Create: `src/features/memory/data/dummy-memories.ts`
- Create: `src/features/memory/components/memory-page.tsx`
- Test: `src/features/memory/components/memory-page.test.tsx`
- Modify: `src/app/(app)/memory/page.tsx`

- [ ] **Step 1: Write failing tests**

Assert the page renders Memory, representative preference/project records,
category/source/confidence labels, the chat-management note, grouped category
headings, and expandable IDs/timestamps.

- [ ] **Step 2: Verify red**

Run the memory test and expect the missing component import to fail.

- [ ] **Step 3: Implement typed records and page**

Define `MemoryRecord` with documented database fields plus `confidence` and
`lastUsedAt`. Seed realistic preference, project, and personal-context records.
Group by category and render open rows with purple accents.

- [ ] **Step 4: Verify green**

Run the memory test and expect it to pass.

### Task 3: Habits page

**Files:**
- Create: `src/features/habits/types/habit-record.ts`
- Create: `src/features/habits/data/dummy-habits.ts`
- Create: `src/features/habits/components/habits-page.tsx`
- Test: `src/features/habits/components/habits-page.test.tsx`
- Modify: `src/app/(app)/habits/page.tsx`

- [ ] **Step 1: Write failing tests**

Assert active and paused habits, cadence, streak, recent completion, check-in
notes, and debug IDs render.

- [ ] **Step 2: Verify red**

Run the habits test and expect the missing component import to fail.

- [ ] **Step 3: Implement typed records and page**

Define habit and check-in types matching `habits` and `habit_checkins`. Seed
active and paused examples. Render green/teal rows with status and recent
check-in summaries.

- [ ] **Step 4: Verify green**

Run the habits test and expect it to pass.

### Task 4: Automations page

**Files:**
- Create: `src/features/automations/types/automation-record.ts`
- Create: `src/features/automations/data/dummy-automations.ts`
- Create: `src/features/automations/components/automations-page.tsx`
- Test: `src/features/automations/components/automations-page.test.tsx`
- Modify: `src/app/(app)/automations/page.tsx`

- [ ] **Step 1: Write failing tests**

Assert active/paused states, human-readable schedules, next and last run times,
successful output, and failed-run error details render.

- [ ] **Step 2: Verify red**

Run the automations test and expect the missing component import to fail.

- [ ] **Step 3: Implement typed records and page**

Model automation and latest-run records after `automations` and
`automation_runs`. Use amber accents and restrained danger treatment for
failed runs.

- [ ] **Step 4: Verify green**

Run the automations test and expect it to pass.

### Task 5: Integrations page

**Files:**
- Create: `src/features/integrations/types/integration-record.ts`
- Create: `src/features/integrations/data/dummy-integrations.ts`
- Create: `src/features/integrations/components/integrations-page.tsx`
- Test: `src/features/integrations/components/integrations-page.test.tsx`
- Modify: `src/app/(app)/integrations/page.tsx`

- [ ] **Step 1: Write failing tests**

Assert Google Calendar, Notion, and MCP providers render with connected/error
states, scopes, resources, last sync, action logs, and visible failure details.

- [ ] **Step 2: Verify red**

Run the integrations test and expect the missing component import to fail.

- [ ] **Step 3: Implement typed records and page**

Model connections, resources, and action logs after the documented integration
tables. Render indigo-accented provider sections without connection controls.

- [ ] **Step 4: Verify green**

Run the integrations test and expect it to pass.

### Task 6: Settings page

**Files:**
- Create: `src/features/settings/types/settings-record.ts`
- Create: `src/features/settings/data/dummy-settings.ts`
- Create: `src/features/settings/components/theme-selector.tsx`
- Create: `src/features/settings/components/settings-page.tsx`
- Test: `src/features/settings/components/settings-page.test.tsx`
- Modify: `src/app/(app)/settings/page.tsx`

- [ ] **Step 1: Write failing tests**

Mock `next-themes`. Assert Patch identity, account/timezone, permission
summaries, and light/dark/system controls render. Click Dark and assert
`setTheme("dark")`.

- [ ] **Step 2: Verify red**

Run the settings test and expect the missing component import to fail.

- [ ] **Step 3: Implement settings**

Keep identity and backend-facing preferences read-only. Build an accessible
three-option theme selector using `useTheme`, with selected styling and mounted
state handling to avoid hydration mismatch.

- [ ] **Step 4: Verify green**

Run the settings test and expect it to pass.

### Task 7: Route and full verification

**Files:**
- Modify only if verification exposes defects in the files above.

- [ ] **Step 1: Run focused feature tests**

```powershell
npm test -- src/shared/components/display/display-primitives.test.tsx src/features/memory/components/memory-page.test.tsx src/features/habits/components/habits-page.test.tsx src/features/automations/components/automations-page.test.tsx src/features/integrations/components/integrations-page.test.tsx src/features/settings/components/settings-page.test.tsx
```

- [ ] **Step 2: Run repository checks**

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: zero failures and production routes for all five pages.

- [ ] **Step 3: Browser verification**

Run the local app and inspect `/memory`, `/habits`, `/automations`,
`/integrations`, and `/settings` at 1440px desktop and 390px mobile widths.
Check light/dark rendering, native debug disclosures, no overflow, and the
functional theme selector.

- [ ] **Step 4: Clean temporary artifacts**

Remove generated screenshots, Playwright session files, and temporary logs.

