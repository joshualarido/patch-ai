import type { Database } from "@/shared/db/supabase/database.types";
import type { AutomationRecord } from "../types/automation-record";

type Automation = Database["public"]["Tables"]["automations"]["Row"];
type Run = Database["public"]["Tables"]["automation_runs"]["Row"];
export function buildAutomationsPageData(automations: Automation[], runs: Run[]): AutomationRecord[] {
  return automations.map((item) => {
    const latest = runs.filter((run) => run.automation_id === item.id).toSorted((a, b) => b.started_at.localeCompare(a.started_at))[0];
    return {
      id: item.id, userId: item.user_id, title: item.title, promptSummary: item.prompt,
      schedule: item.schedule, status: item.status as AutomationRecord["status"],
      lastRunAt: item.last_run_at ?? undefined, nextRunAt: item.next_run_at ?? undefined,
      integrationContext: item.integration_context, createdAt: item.created_at, updatedAt: item.updated_at,
      latestRun: latest ? { id: latest.id, status: latest.status as NonNullable<AutomationRecord["latestRun"]>["status"], startedAt: latest.started_at, finishedAt: latest.finished_at ?? undefined, output: latest.output ?? undefined, error: latest.error ?? undefined } : undefined,
    };
  });
}
