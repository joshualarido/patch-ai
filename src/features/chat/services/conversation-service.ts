import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
const schema = z.object({ title: z.string().trim().min(1).nullable().optional(), metadata: z.record(z.string(), z.json()).default({}) });
const updateSchema = schema.partial().refine((value) => Object.keys(value).length > 0, "No changes provided");
export async function listConversations(client: Client, userId: string) {
  const result = await client.from("conversations").select("*").eq("user_id", userId).order("updated_at", { ascending: false });
  requireServiceSuccess(result, "Conversation"); return result.data ?? [];
}
export async function getConversation(client: Client, userId: string, id: string) {
  return requireServiceData(await client.from("conversations").select("*").eq("user_id", userId).eq("id", id).maybeSingle(), "Conversation");
}
export async function createConversation(client: Client, userId: string, input: z.input<typeof schema> = {}) {
  const value = parseServiceInput(schema, input);
  return requireServiceData(await client.from("conversations").insert({ user_id: userId, title: value.title, metadata: value.metadata as Json }).select().single(), "Conversation");
}
export async function updateConversation(client: Client, userId: string, id: string, input: z.input<typeof updateSchema>) {
  const value = parseServiceInput(updateSchema, input);
  const patch: Database["public"]["Tables"]["conversations"]["Update"] = {};
  if (value.title !== undefined) patch.title = value.title;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return requireServiceData(await client.from("conversations").update(patch).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Conversation");
}
export async function deleteConversation(client: Client, userId: string, id: string) {
  requireServiceData(await client.from("conversations").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Conversation");
}
