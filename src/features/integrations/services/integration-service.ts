import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
const providerSchema = z.enum(["google_calendar", "notion", "mcp"]);
const connectionSchema = z.object({
  provider: providerSchema, status: z.enum(["connected", "disconnected", "expired", "revoked", "error"]).default("disconnected"),
  scopes: z.array(z.string().trim().min(1)).default([]), expiresAt: z.iso.datetime().nullable().optional(),
  lastSyncedAt: z.iso.datetime().nullable().optional(), metadata: z.record(z.string(), z.json()).default({}),
});
const resourceSchema = z.object({
  provider: providerSchema, resourceType: z.string().trim().min(1), externalId: z.string().trim().min(1),
  title: z.string().trim().min(1), url: z.url().nullable().optional(),
  lastSyncedAt: z.iso.datetime().nullable().optional(), metadata: z.record(z.string(), z.json()).default({}),
});
export async function listIntegrationConnections(client: Client, userId: string) {
  const result = await client.from("integration_connections").select("id,user_id,provider,status,scopes,expires_at,last_synced_at,created_at,updated_at,metadata").eq("user_id", userId).order("provider");
  requireServiceSuccess(result, "Integration connection"); return result.data ?? [];
}
export async function getIntegrationConnection(client: Client, userId: string, id: string) {
  return requireServiceData(await client.from("integration_connections").select("id,user_id,provider,status,scopes,expires_at,last_synced_at,created_at,updated_at,metadata").eq("user_id", userId).eq("id", id).maybeSingle(), "Integration connection");
}
export async function upsertIntegrationConnection(client: Client, userId: string, input: z.input<typeof connectionSchema>) {
  const value = parseServiceInput(connectionSchema, input);
  return requireServiceData(await client.from("integration_connections").upsert({
    user_id: userId, provider: value.provider, status: value.status, scopes: value.scopes,
    expires_at: value.expiresAt, last_synced_at: value.lastSyncedAt, metadata: value.metadata as Json,
  }, { onConflict: "user_id,provider" }).select("id,user_id,provider,status,scopes,expires_at,last_synced_at,created_at,updated_at,metadata").single(), "Integration connection");
}
export async function deleteIntegrationConnection(client: Client, userId: string, id: string) {
  requireServiceData(await client.from("integration_connections").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Integration connection");
}
export async function listIntegrationResources(client: Client, userId: string, connectionId: string) {
  await getIntegrationConnection(client, userId, connectionId);
  const result = await client.from("integration_resources").select("*").eq("user_id", userId).eq("connection_id", connectionId).order("title");
  requireServiceSuccess(result, "Integration resource"); return result.data ?? [];
}
export async function createIntegrationResource(client: Client, userId: string, connectionId: string, input: z.input<typeof resourceSchema>) {
  await getIntegrationConnection(client, userId, connectionId);
  const value = parseServiceInput(resourceSchema, input);
  return requireServiceData(await client.from("integration_resources").insert({
    user_id: userId, connection_id: connectionId, provider: value.provider, resource_type: value.resourceType,
    external_id: value.externalId, title: value.title, url: value.url, last_synced_at: value.lastSyncedAt,
    metadata: value.metadata as Json,
  }).select().single(), "Integration resource");
}
export async function deleteIntegrationResource(client: Client, userId: string, id: string) {
  requireServiceData(await client.from("integration_resources").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Integration resource");
}
