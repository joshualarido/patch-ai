import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { getConversation } from "./conversation-service";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
const schema = z.object({
  role: z.enum(["user", "assistant", "system", "tool"]), content: z.string().trim().min(1),
  metadata: z.record(z.string(), z.json()).default({}),
});
export async function listMessages(client: Client, userId: string, conversationId: string) {
  await getConversation(client, userId, conversationId);
  const result = await client.from("messages").select("*").eq("user_id", userId).eq("conversation_id", conversationId).order("created_at", { ascending: true });
  requireServiceSuccess(result, "Message"); return result.data ?? [];
}
export async function getMessage(client: Client, userId: string, id: string) {
  return requireServiceData(await client.from("messages").select("*").eq("user_id", userId).eq("id", id).maybeSingle(), "Message");
}
export async function createMessage(client: Client, userId: string, conversationId: string, input: z.input<typeof schema>) {
  await getConversation(client, userId, conversationId);
  const value = parseServiceInput(schema, input);
  return requireServiceData(await client.from("messages").insert({ user_id: userId, conversation_id: conversationId, role: value.role, content: value.content, metadata: value.metadata as Json }).select().single(), "Message");
}
export async function updateMessage(client: Client, userId: string, id: string, input: Partial<z.input<typeof schema>>) {
  const value = parseServiceInput(schema.partial().refine((item) => Object.keys(item).length > 0, "No changes provided"), input);
  const patch: Database["public"]["Tables"]["messages"]["Update"] = {};
  if (value.role !== undefined) patch.role = value.role;
  if (value.content !== undefined) patch.content = value.content;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return requireServiceData(await client.from("messages").update(patch).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Message");
}
export async function deleteMessage(client: Client, userId: string, id: string) {
  requireServiceData(await client.from("messages").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Message");
}
