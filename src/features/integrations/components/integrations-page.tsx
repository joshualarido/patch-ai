import { HiOutlinePuzzlePiece } from "react-icons/hi2";
import { DebugDetails } from "@/shared/components/display/debug-details";
import { FeaturePageHeader } from "@/shared/components/display/feature-page-header";
import { StatusBadge } from "@/shared/components/display/status-badge";
import { SummaryStrip } from "@/shared/components/display/summary-strip";
import { DisplayState } from "@/shared/components/display/display-state";
import type { PageDataState } from "@/shared/types/page-data-state";
import type { IntegrationRecord } from "../types/integration-record";

export function IntegrationsPage({ state }: { state: PageDataState<IntegrationRecord[]> }) {
  const integrations = state.status === "ready" ? state.data : [];
  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <FeaturePageHeader title="Integrations" description="Inspect external connections, resources, permissions, and recent tool activity." icon={HiOutlinePuzzlePiece} tone="indigo" />
        <SummaryStrip items={[{ label: "Connected", value: String(integrations.filter((item) => item.status === "connected").length) }, { label: "Needs attention", value: String(integrations.filter((item) => item.status !== "connected").length) }, { label: "Resources", value: String(integrations.reduce((sum, item) => sum + item.resources.length, 0)) }, { label: "Recent actions", value: String(integrations.reduce((sum, item) => sum + item.recentActions.length, 0)) }]} />
        <p className="mt-5 text-sm text-muted-foreground">Connections and permission changes will be initiated through chat.</p>
        {state.status === "empty" ? <DisplayState title="No integrations configured" description="Connections created through chat will appear here." variant="empty" /> : null}
        {state.status === "error" ? <DisplayState title="Integrations unavailable" description="Patch could not load external connections." variant="unavailable" /> : null}
        {state.status === "ready" ? (
        <div className="mt-8 space-y-4">
          {integrations.map((integration) => (
            <article className="rounded-xl border bg-card p-4 sm:p-5" key={integration.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-base font-semibold">{integration.label}</h2><p className="mt-1 text-sm text-muted-foreground">Last sync: {integration.lastSyncedAt ?? "Never"}</p></div>
                <StatusBadge tone={integration.status === "connected" ? "success" : "danger"}>{integration.status}</StatusBadge>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">{integration.scopes.map((scope) => <StatusBadge key={scope}>{scope}</StatusBadge>)}</div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Resources</p>{integration.resources.map((resource) => <p className="mt-1 text-sm font-medium" key={resource.id}>{resource.title}</p>)}</div>
                <div className={`rounded-lg border p-3 ${integration.recentActions[0]?.status === "failed" ? "border-red-200 bg-red-50 dark:border-red-950 dark:bg-red-950/30" : "bg-muted/50"}`}><p className="text-xs text-muted-foreground">Latest action</p><p className="mt-1 text-sm">{integration.recentActions[0]?.error ?? integration.recentActions[0]?.outputSummary}</p></div>
              </div>
              <DebugDetails items={[{ label: "Connection ID", value: integration.id }, { label: "Provider", value: integration.provider }, { label: "User ID", value: integration.userId }, { label: "Created", value: integration.createdAt }, { label: "Updated", value: integration.updatedAt }, { label: "Action log IDs", value: integration.recentActions.map((action) => action.id).join(", ") }]} />
            </article>
          ))}
        </div>) : null}
      </div>
    </div>
  );
}
