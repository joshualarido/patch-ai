import type { Database } from "@/shared/db/supabase/database.types";
import type { IntegrationRecord } from "../types/integration-record";

type Connection = Omit<Database["public"]["Tables"]["integration_connections"]["Row"], "access_token_encrypted" | "refresh_token_encrypted">;
type Resource = Database["public"]["Tables"]["integration_resources"]["Row"];
type Action = Database["public"]["Tables"]["integration_action_logs"]["Row"];
const labels = { google_calendar: "Google Calendar", notion: "Notion", mcp: "MCP tools" };
export function buildIntegrationsPageData(connections: Connection[], resources: Resource[], actions: Action[]): IntegrationRecord[] {
  return connections.map((item) => ({
    id: item.id, userId: item.user_id, provider: item.provider as IntegrationRecord["provider"],
    label: labels[item.provider as keyof typeof labels] ?? item.provider, status: item.status as IntegrationRecord["status"],
    scopes: item.scopes, expiresAt: item.expires_at ?? undefined, createdAt: item.created_at, updatedAt: item.updated_at,
    lastSyncedAt: item.last_synced_at ?? undefined,
    resources: resources.filter((resource) => resource.connection_id === item.id).map((resource) => ({ id: resource.id, resourceType: resource.resource_type, externalId: resource.external_id, title: resource.title, url: resource.url ?? undefined, lastSyncedAt: resource.last_synced_at ?? undefined })),
    recentActions: actions.filter((action) => action.connection_id === item.id).toSorted((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5).map((action) => ({ id: action.id, actionType: action.action_type as IntegrationRecord["recentActions"][number]["actionType"], status: action.status as "success" | "failed", createdAt: action.created_at, outputSummary: action.output_summary ?? undefined, error: action.error ?? undefined })),
  }));
}
