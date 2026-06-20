import { HiOutlineSparkles } from "react-icons/hi2";
import { DebugDetails } from "@/shared/components/display/debug-details";
import { FeaturePageHeader } from "@/shared/components/display/feature-page-header";
import { StatusBadge } from "@/shared/components/display/status-badge";
import { SummaryStrip } from "@/shared/components/display/summary-strip";
import { DisplayState } from "@/shared/components/display/display-state";
import type { PageDataState } from "@/shared/types/page-data-state";
import type { AutomationRecord } from "../types/automation-record";

export function AutomationsPage({ state }: { state: PageDataState<AutomationRecord[]> }) {
  const automations = state.status === "ready" ? state.data : [];
  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <FeaturePageHeader title="Automations" description="Inspect scheduled assistant workflows and their latest execution health." icon={HiOutlineSparkles} tone="amber" />
        <SummaryStrip items={[{ label: "Active", value: String(automations.filter((item) => item.status === "active").length) }, { label: "Paused", value: String(automations.filter((item) => item.status === "paused").length) }, { label: "Successful runs", value: String(automations.filter((item) => item.latestRun?.status === "success").length) }, { label: "Needs attention", value: String(automations.filter((item) => item.latestRun?.status === "failed").length) }]} />
        <p className="mt-5 text-sm text-muted-foreground">Automation creation and control stay chat-driven for this MVP.</p>
        {state.status === "empty" ? <DisplayState title="No automations yet" description="Scheduled workflows created through chat will appear here." variant="empty" /> : null}
        {state.status === "error" ? <DisplayState title="Automations unavailable" description="Patch could not load scheduled workflows." variant="unavailable" /> : null}
        {state.status === "ready" ? (
        <div className="mt-8 divide-y rounded-xl border bg-card px-4">
          {automations.map((automation) => (
            <article className="py-5" key={automation.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-base font-semibold">{automation.title}</h2><p className="mt-1 text-sm text-muted-foreground">{automation.promptSummary}</p></div>
                <StatusBadge tone={automation.status === "active" ? "success" : "warning"}>{automation.status}</StatusBadge>
              </div>
              <p className="mt-4 text-sm font-medium">{automation.schedule}</p>
              <div className={`mt-4 rounded-lg border p-3 ${automation.latestRun?.status === "failed" ? "border-red-200 bg-red-50 dark:border-red-950 dark:bg-red-950/30" : "bg-muted/40"}`}>
                <div className="flex items-center gap-2"><StatusBadge tone={automation.latestRun?.status === "failed" ? "danger" : "success"}>{automation.latestRun?.status ?? "not run"}</StatusBadge><span className="text-xs text-muted-foreground">Latest run</span></div>
                <p className="mt-2 text-sm">{automation.latestRun?.error ?? automation.latestRun?.output}</p>
              </div>
              <DebugDetails items={[{ label: "Automation ID", value: automation.id }, { label: "Run ID", value: automation.latestRun?.id ?? "none" }, { label: "Last run", value: automation.lastRunAt ?? "never" }, { label: "Next run", value: automation.nextRunAt ?? "not scheduled" }, { label: "Integration context", value: automation.integrationContext.join(", ") }, { label: "Error", value: automation.latestRun?.error ?? "none" }]} />
            </article>
          ))}
        </div>) : null}
      </div>
    </div>
  );
}
