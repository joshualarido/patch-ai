import { IntegrationsPage } from "@/features/integrations/components/integrations-page";
import { buildIntegrationsPageData } from "@/features/integrations/services/build-integrations-page-data";
import { listIntegrationConnections, listIntegrationResources } from "@/features/integrations/services/integration-service";
import { listIntegrationActionLogs } from "@/features/agent/services/log-service";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";
import type { IntegrationRecord } from "@/features/integrations/types/integration-record";
import type { PageDataState } from "@/shared/types/page-data-state";

export default async function IntegrationsRoute() {
  const user = await requireCurrentUser();
  const client = await createServerSupabaseClient();
  let state: PageDataState<IntegrationRecord[]>;
  try {
    const connections = await listIntegrationConnections(client, user.id);
    const resources = (await Promise.all(connections.map((item) => listIntegrationResources(client, user.id, item.id)))).flat();
    const actions = (await Promise.all(connections.map((item) => listIntegrationActionLogs(client, user.id, item.id)))).flat();
    const data = buildIntegrationsPageData(connections, resources, actions);
    state = data.length ? { status: "ready", data } : { status: "empty" };
  } catch {
    state = { status: "error" };
  }
  return <IntegrationsPage state={state} />;
}
