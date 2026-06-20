import { HiOutlineArrowPathRoundedSquare } from "react-icons/hi2";
import { DebugDetails } from "@/shared/components/display/debug-details";
import { FeaturePageHeader } from "@/shared/components/display/feature-page-header";
import { StatusBadge } from "@/shared/components/display/status-badge";
import { SummaryStrip } from "@/shared/components/display/summary-strip";
import { DisplayState } from "@/shared/components/display/display-state";
import type { PageDataState } from "@/shared/types/page-data-state";
import type { HabitRecord } from "../types/habit-record";

export function HabitsPage({ state }: { state: PageDataState<HabitRecord[]> }) {
  const habits = state.status === "ready" ? state.data : [];
  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <FeaturePageHeader title="Habits" description="Review routines and recent check-ins recorded through Patch." icon={HiOutlineArrowPathRoundedSquare} tone="green" />
        <SummaryStrip items={[{ label: "Active", value: String(habits.filter((item) => item.status === "active").length) }, { label: "Paused", value: String(habits.filter((item) => item.status === "paused").length) }, { label: "Best streak", value: `${Math.max(0, ...habits.map((item) => item.currentStreak))} days` }, { label: "This week", value: `${habits.reduce((sum, item) => sum + item.completedLast7Days, 0)} check-ins` }]} />
        <p className="mt-5 text-sm text-muted-foreground">Habit changes and check-ins are managed through chat for this MVP.</p>
        {state.status === "empty" ? <DisplayState title="No habits yet" description="Habits created through chat will appear here." variant="empty" /> : null}
        {state.status === "error" ? <DisplayState title="Habits unavailable" description="Patch could not load your routines." variant="unavailable" /> : null}
        {state.status === "ready" ? (
        <div className="mt-8 divide-y rounded-xl border bg-card px-4">
          {habits.map((habit) => (
            <article className="py-5" key={habit.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-base font-semibold">{habit.title}</h2><p className="mt-1 text-sm text-muted-foreground">{habit.description}</p></div>
                <StatusBadge tone={habit.status === "active" ? "success" : "warning"}>{habit.status}</StatusBadge>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <span><b>{habit.frequency}</b> cadence</span>
                <span><b>{habit.currentStreak} day streak</b></span>
                <span><b>{habit.completedLast7Days}/7</b> recent</span>
              </div>
              <div className="mt-4 rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-medium text-muted-foreground">Latest check-in</p>
                <p className="mt-1 text-sm">{habit.recentCheckIns[0]?.note ?? habit.recentCheckIns[0]?.status}</p>
              </div>
              <DebugDetails items={[{ label: "Habit ID", value: habit.id }, { label: "User ID", value: habit.userId }, { label: "Created", value: habit.createdAt }, { label: "Updated", value: habit.updatedAt }, { label: "Check-in IDs", value: habit.recentCheckIns.map((item) => item.id).join(", ") }]} />
            </article>
          ))}
        </div>) : null}
      </div>
    </div>
  );
}
