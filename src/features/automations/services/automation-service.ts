import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
const automationSchema = z.object({
  title: z.string().trim().min(1), prompt: z.string().trim().min(1), schedule: z.string().trim().min(1),
  status: z.enum(["active", "paused", "disabled"]).default("active"),
  lastRunAt: z.iso.datetime().nullable().optional(), nextRunAt: z.iso.datetime().nullable().optional(),
  integrationContext: z.array(z.string().trim().min(1)).default([]),
  metadata: z.record(z.string(), z.json()).default({}),
});
const updateAutomationSchema = automationSchema.partial().refine((value) => Object.keys(value).length > 0, "No changes provided");
const runSchema = z.object({
  status: z.enum(["running", "success", "failed", "skipped"]), startedAt: z.iso.datetime().optional(),
  finishedAt: z.iso.datetime().nullable().optional(), output: z.string().nullable().optional(),
  error: z.string().nullable().optional(), metadata: z.record(z.string(), z.json()).default({}),
});
function write(value: z.output<typeof updateAutomationSchema>) {
  const patch: Database["public"]["Tables"]["automations"]["Update"] = {};
  if (value.title !== undefined) patch.title = value.title;
  if (value.prompt !== undefined) patch.prompt = value.prompt;
  if (value.schedule !== undefined) patch.schedule = value.schedule;
  if (value.status !== undefined) patch.status = value.status;
  if (value.lastRunAt !== undefined) patch.last_run_at = value.lastRunAt;
  if (value.nextRunAt !== undefined) patch.next_run_at = value.nextRunAt;
  if (value.integrationContext !== undefined) patch.integration_context = value.integrationContext;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return patch;
}
export async function listAutomations(client: Client, userId: string) {
  const result = await client.from("automations").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  requireServiceSuccess(result, "Automation"); return result.data ?? [];
}
export async function getAutomation(client: Client, userId: string, id: string) {
  return requireServiceData(await client.from("automations").select("*").eq("user_id", userId).eq("id", id).maybeSingle(), "Automation");
}
export async function createAutomation(client: Client, userId: string, input: z.input<typeof automationSchema>) {
  const value = parseServiceInput(automationSchema, input);
  return requireServiceData(await client.from("automations").insert({ user_id: userId, ...write(value), title: value.title, prompt: value.prompt, schedule: value.schedule }).select().single(), "Automation");
}
export async function updateAutomation(client: Client, userId: string, id: string, input: z.input<typeof updateAutomationSchema>) {
  const value = parseServiceInput(updateAutomationSchema, input);
  return requireServiceData(await client.from("automations").update(write(value)).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Automation");
}
export async function deleteAutomation(client: Client, userId: string, id: string) {
  requireServiceData(await client.from("automations").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Automation");
}
export async function listAutomationRuns(client: Client, userId: string, automationId: string) {
  await getAutomation(client, userId, automationId);
  const result = await client.from("automation_runs").select("*").eq("user_id", userId).eq("automation_id", automationId).order("started_at", { ascending: false });
  requireServiceSuccess(result, "Automation run"); return result.data ?? [];
}
export async function createAutomationRun(client: Client, userId: string, automationId: string, input: z.input<typeof runSchema>) {
  await getAutomation(client, userId, automationId);
  const value = parseServiceInput(runSchema, input);
  return requireServiceData(await client.from("automation_runs").insert({
    user_id: userId, automation_id: automationId, status: value.status, started_at: value.startedAt,
    finished_at: value.finishedAt, output: value.output, error: value.error, metadata: value.metadata as Json,
  }).select().single(), "Automation run");
}
export async function updateAutomationRun(client: Client, userId: string, id: string, input: z.input<typeof runSchema.partial>) {
  const value = parseServiceInput(runSchema.partial().refine((item) => Object.keys(item).length > 0, "No changes provided"), input);
  const patch: Database["public"]["Tables"]["automation_runs"]["Update"] = {};
  if (value.status !== undefined) patch.status = value.status;
  if (value.startedAt !== undefined) patch.started_at = value.startedAt;
  if (value.finishedAt !== undefined) patch.finished_at = value.finishedAt;
  if (value.output !== undefined) patch.output = value.output;
  if (value.error !== undefined) patch.error = value.error;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return requireServiceData(await client.from("automation_runs").update(patch).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Automation run");
}
