import { HiOutlineCircleStack } from "react-icons/hi2";
import { DebugDetails } from "@/shared/components/display/debug-details";
import { FeaturePageHeader } from "@/shared/components/display/feature-page-header";
import { StatusBadge } from "@/shared/components/display/status-badge";
import { SummaryStrip } from "@/shared/components/display/summary-strip";
import { DisplayState } from "@/shared/components/display/display-state";
import type { PageDataState } from "@/shared/types/page-data-state";
import type { MemoryCategory } from "../types/memory-record";
import type { MemoryRecord } from "../types/memory-record";

const labels: Record<MemoryCategory, string> = { preference: "Preferences", project: "Projects", habit: "Habits", personal_context: "Personal context", instruction: "Instructions", other: "Other" };

export function MemoryPage({ state }: { state: PageDataState<MemoryRecord[]> }) {
  const memories = state.status === "ready" ? state.data : [];
  const groups = Object.entries(labels).map(([category, label]) => ({
    category: category as MemoryCategory,
    label,
    items: memories.filter((item) => item.category === category),
  }));
  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <FeaturePageHeader title="Memory" description="Inspect the personal context Patch may use in future conversations." icon={HiOutlineCircleStack} tone="purple" />
        <SummaryStrip items={[{ label: "Saved memories", value: String(memories.length) }, { label: "User confirmed", value: String(memories.filter((item) => item.source === "user").length) }, { label: "External references", value: String(memories.filter((item) => item.externalRefId).length) }, { label: "Recently used", value: String(memories.filter((item) => item.lastUsedAt).length) }]} />
        <p className="mt-5 text-sm text-muted-foreground">Managed through chat for this MVP. Persistent memory stays visible and inspectable here.</p>
        {state.status === "empty" ? <DisplayState title="No memories saved" description="Memories created through chat will appear here." variant="empty" /> : null}
        {state.status === "error" ? <DisplayState title="Memory unavailable" description="Patch could not load your saved context." variant="unavailable" /> : null}
        {state.status === "ready" ? (
        <div className="mt-8 space-y-9">
          {groups.map((group) => group.items.length ? (
            <section key={group.category}>
              <h2 className="mb-3 text-sm font-semibold">{group.label}</h2>
              <div className="divide-y rounded-xl border bg-card px-4">
                {group.items.map((memory) => (
                  <article className="py-4" key={memory.id}>
                    <p className="text-sm font-medium leading-6">{memory.content}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge tone="info">{memory.source}</StatusBadge>
                      <StatusBadge>{Math.round(memory.confidence * 100)}% confidence</StatusBadge>
                      {memory.externalSource ? <StatusBadge tone="warning">{memory.externalSource}</StatusBadge> : null}
                    </div>
                    <DebugDetails items={[{ label: "Record ID", value: memory.id }, { label: "User ID", value: memory.userId }, { label: "Created", value: memory.createdAt }, { label: "Updated", value: memory.updatedAt }, { label: "Last used", value: memory.lastUsedAt }, { label: "External reference", value: memory.externalRefId ?? "none" }]} />
                  </article>
                ))}
              </div>
            </section>
          ) : null)}
        </div>) : null}
      </div>
    </div>
  );
}
