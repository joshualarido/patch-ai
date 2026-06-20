import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { getConversation } from "@/features/chat/services/conversation-service";
import { getIntegrationConnection } from "@/features/integrations/services/integration-service";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
const metadata = z.record(z.string(), z.json()).default({});
const agentRunSchema = z.object({
  conversationId: z.string().uuid().nullable().optional(), messageId: z.string().uuid().nullable().optional(),
  status: z.enum(["queued", "running", "success", "failed", "cancelled"]).default("running"),
  modelProvider: z.string().trim().min(1).nullable().optional(), modelName: z.string().trim().min(1).nullable().optional(),
  startedAt: z.iso.datetime().optional(), finishedAt: z.iso.datetime().nullable().optional(),
  inputSummary: z.string().nullable().optional(), outputSummary: z.string().nullable().optional(),
  error: z.string().nullable().optional(), metadata,
});
const toolCallSchema = z.object({
  toolName: z.string().trim().min(1), toolInput: z.record(z.string(), z.json()).default({}),
  toolOutput: z.json().nullable().optional(), status: z.enum(["queued", "running", "success", "failed", "cancelled"]).default("running"),
  startedAt: z.iso.datetime().optional(), finishedAt: z.iso.datetime().nullable().optional(),
  error: z.string().nullable().optional(), metadata,
});
const actionLogSchema = z.object({
  connectionId: z.string().uuid().nullable().optional(), provider: z.enum(["google_calendar", "notion", "mcp"]),
  actionType: z.enum(["read", "search", "create", "update", "delete", "execute"]),
  resourceType: z.string().trim().min(1).nullable().optional(), resourceId: z.string().uuid().nullable().optional(),
  status: z.enum(["success", "failed"]), inputSummary: z.string().nullable().optional(),
  outputSummary: z.string().nullable().optional(), error: z.string().nullable().optional(), metadata,
});
export async function listAgentRuns(client: Client, userId: string) {
  const result = await client.from("agent_runs").select("*").eq("user_id", userId).order("started_at", { ascending: false });
  requireServiceSuccess(result, "Agent run"); return result.data ?? [];
}
export async function createAgentRun(client: Client, userId: string, input: z.input<typeof agentRunSchema>) {
  const value = parseServiceInput(agentRunSchema, input);
  if (value.conversationId) await getConversation(client, userId, value.conversationId);
  return requireServiceData(await client.from("agent_runs").insert({
    user_id: userId, conversation_id: value.conversationId, message_id: value.messageId, status: value.status,
    model_provider: value.modelProvider, model_name: value.modelName, started_at: value.startedAt,
    finished_at: value.finishedAt, input_summary: value.inputSummary, output_summary: value.outputSummary,
    error: value.error, metadata: value.metadata as Json,
  }).select().single(), "Agent run");
}
export async function updateAgentRun(client: Client, userId: string, id: string, input: Partial<z.input<typeof agentRunSchema>>) {
  const value = parseServiceInput(agentRunSchema.partial().refine((item) => Object.keys(item).length > 0, "No changes provided"), input);
  const patch: Database["public"]["Tables"]["agent_runs"]["Update"] = {};
  const map = {
    conversationId: "conversation_id", messageId: "message_id", status: "status", modelProvider: "model_provider",
    modelName: "model_name", startedAt: "started_at", finishedAt: "finished_at", inputSummary: "input_summary",
    outputSummary: "output_summary", error: "error",
  } as const;
  for (const [inputKey, dbKey] of Object.entries(map) as [keyof typeof map, (typeof map)[keyof typeof map]][]) {
    if (value[inputKey] !== undefined) (patch as Record<string, unknown>)[dbKey] = value[inputKey];
  }
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return requireServiceData(await client.from("agent_runs").update(patch).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Agent run");
}
async function requireAgentRun(client: Client, userId: string, id: string) {
  return requireServiceData(await client.from("agent_runs").select("id").eq("user_id", userId).eq("id", id).maybeSingle(), "Agent run");
}
export async function createToolCall(client: Client, userId: string, agentRunId: string, input: z.input<typeof toolCallSchema>) {
  await requireAgentRun(client, userId, agentRunId);
  const value = parseServiceInput(toolCallSchema, input);
  return requireServiceData(await client.from("tool_calls").insert({
    user_id: userId, agent_run_id: agentRunId, tool_name: value.toolName, tool_input: value.toolInput as Json,
    tool_output: value.toolOutput as Json, status: value.status, started_at: value.startedAt,
    finished_at: value.finishedAt, error: value.error, metadata: value.metadata as Json,
  }).select().single(), "Tool call");
}
export async function listToolCalls(client: Client, userId: string, agentRunId: string) {
  await requireAgentRun(client, userId, agentRunId);
  const result = await client.from("tool_calls").select("*").eq("user_id", userId).eq("agent_run_id", agentRunId).order("started_at");
  requireServiceSuccess(result, "Tool call"); return result.data ?? [];
}
export async function createIntegrationActionLog(client: Client, userId: string, input: z.input<typeof actionLogSchema>) {
  const value = parseServiceInput(actionLogSchema, input);
  if (value.connectionId) await getIntegrationConnection(client, userId, value.connectionId);
  return requireServiceData(await client.from("integration_action_logs").insert({
    user_id: userId, connection_id: value.connectionId, provider: value.provider, action_type: value.actionType,
    resource_type: value.resourceType, resource_id: value.resourceId, status: value.status,
    input_summary: value.inputSummary, output_summary: value.outputSummary, error: value.error,
    metadata: value.metadata as Json,
  }).select().single(), "Integration action log");
}
export async function listIntegrationActionLogs(client: Client, userId: string, connectionId?: string) {
  let query = client.from("integration_action_logs").select("*").eq("user_id", userId);
  if (connectionId) query = query.eq("connection_id", connectionId);
  const result = await query.order("created_at", { ascending: false });
  requireServiceSuccess(result, "Integration action log"); return result.data ?? [];
}
