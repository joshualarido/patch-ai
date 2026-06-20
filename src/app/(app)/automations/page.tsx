import { AutomationsPage } from "@/features/automations/components/automations-page";
import { buildAutomationsPageData } from "@/features/automations/services/build-automations-page-data";
import { listAutomationRuns, listAutomations } from "@/features/automations/services/automation-service";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";
import type { AutomationRecord } from "@/features/automations/types/automation-record";
import type { PageDataState } from "@/shared/types/page-data-state";

export default async function AutomationsRoute() {
  const user = await requireCurrentUser();
  const client = await createServerSupabaseClient();
  let state: PageDataState<AutomationRecord[]>;
  try {
    const automations = await listAutomations(client, user.id);
    const runs = (await Promise.all(automations.map((item) => listAutomationRuns(client, user.id, item.id)))).flat();
    const data = buildAutomationsPageData(automations, runs);
    state = data.length ? { status: "ready", data } : { status: "empty" };
  } catch {
    state = { status: "error" };
  }
  return <AutomationsPage state={state} />;
}
