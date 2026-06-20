import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
type MemoryRow = Database["public"]["Tables"]["memories"]["Row"];
const memorySchema = z.object({
  content: z.string().trim().min(1),
  category: z.enum(["preference", "project", "habit", "personal_context", "instruction", "other"]).default("other"),
  source: z.enum(["user", "assistant", "integration", "import"]).default("user"),
  confidence: z.number().min(0).max(1).default(1),
  externalSource: z.string().trim().min(1).nullable().optional(),
  externalRefId: z.string().trim().min(1).nullable().optional(),
  externalUrl: z.url().nullable().optional(),
  lastUsedAt: z.iso.datetime().nullable().optional(),
  metadata: z.record(z.string(), z.json()).default({}),
});
const updateMemorySchema = memorySchema.partial().refine((value) => Object.keys(value).length > 0, "No changes provided");
export type CreateMemoryInput = z.input<typeof memorySchema>;
export type UpdateMemoryInput = z.input<typeof updateMemorySchema>;

export async function listMemories(client: Client, userId: string): Promise<MemoryRow[]> {
  const result = await client.from("memories").select("*").eq("user_id", userId).order("updated_at", { ascending: false });
  requireServiceSuccess(result, "Memory");
  return result.data ?? [];
}
export async function getMemory(client: Client, userId: string, id: string): Promise<MemoryRow> {
  return requireServiceData(await client.from("memories").select("*").eq("user_id", userId).eq("id", id).maybeSingle(), "Memory");
}
function toMemoryWrite(value: z.output<typeof updateMemorySchema>) {
  const patch: Database["public"]["Tables"]["memories"]["Update"] = {};
  if (value.content !== undefined) patch.content = value.content;
  if (value.category !== undefined) patch.category = value.category;
  if (value.source !== undefined) patch.source = value.source;
  if (value.confidence !== undefined) patch.confidence = value.confidence;
  if (value.externalSource !== undefined) patch.external_source = value.externalSource;
  if (value.externalRefId !== undefined) patch.external_ref_id = value.externalRefId;
  if (value.externalUrl !== undefined) patch.external_url = value.externalUrl;
  if (value.lastUsedAt !== undefined) patch.last_used_at = value.lastUsedAt;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return patch;
}
export async function createMemory(client: Client, userId: string, input: CreateMemoryInput): Promise<MemoryRow> {
  const value = parseServiceInput(memorySchema, input);
  return requireServiceData(await client.from("memories").insert({ user_id: userId, ...toMemoryWrite(value), content: value.content }).select().single(), "Memory");
}
export async function updateMemory(client: Client, userId: string, id: string, input: UpdateMemoryInput): Promise<MemoryRow> {
  const value = parseServiceInput(updateMemorySchema, input);
  return requireServiceData(await client.from("memories").update(toMemoryWrite(value)).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Memory");
}
export async function deleteMemory(client: Client, userId: string, id: string): Promise<void> {
  requireServiceData(await client.from("memories").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Memory");
}
