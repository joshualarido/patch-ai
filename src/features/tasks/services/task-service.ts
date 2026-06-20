import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
type TaskRow = Database["public"]["Tables"]["tasks"]["Row"];

const metadataSchema = z.record(z.string(), z.json()).default({});
const createTaskSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1).nullable().optional(),
  status: z.enum(["open", "in_progress", "completed", "cancelled"]).default("open"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  dueAt: z.iso.datetime().nullable().optional(),
  completedAt: z.iso.datetime().nullable().optional(),
  externalSource: z.string().trim().min(1).nullable().optional(),
  externalRefId: z.string().trim().min(1).nullable().optional(),
  externalUrl: z.url().nullable().optional(),
  metadata: metadataSchema,
});
const updateTaskSchema = createTaskSchema.partial().refine((value) => Object.keys(value).length > 0, "No changes provided");

export type CreateTaskInput = z.input<typeof createTaskSchema>;
export type UpdateTaskInput = z.input<typeof updateTaskSchema>;

export async function listTasks(client: Client, userId: string): Promise<TaskRow[]> {
  const result = await client.from("tasks").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  requireServiceSuccess(result, "Task");
  return result.data ?? [];
}

export async function getTask(client: Client, userId: string, taskId: string): Promise<TaskRow> {
  return requireServiceData(
    await client.from("tasks").select("*").eq("user_id", userId).eq("id", taskId).maybeSingle(),
    "Task",
  );
}

export async function createTask(client: Client, userId: string, input: CreateTaskInput): Promise<TaskRow> {
  const value = parseServiceInput(createTaskSchema, input);
  return requireServiceData(
    await client.from("tasks").insert({
      user_id: userId, title: value.title, description: value.description, status: value.status,
      priority: value.priority, due_at: value.dueAt, completed_at: value.completedAt,
      external_source: value.externalSource, external_ref_id: value.externalRefId,
      external_url: value.externalUrl, metadata: value.metadata as Json,
    }).select().single(),
    "Task",
  );
}

export async function updateTask(client: Client, userId: string, taskId: string, input: UpdateTaskInput): Promise<TaskRow> {
  const value = parseServiceInput(updateTaskSchema, input);
  const patch: Database["public"]["Tables"]["tasks"]["Update"] = {};
  if (value.title !== undefined) patch.title = value.title;
  if (value.description !== undefined) patch.description = value.description;
  if (value.status !== undefined) patch.status = value.status;
  if (value.priority !== undefined) patch.priority = value.priority;
  if (value.dueAt !== undefined) patch.due_at = value.dueAt;
  if (value.completedAt !== undefined) patch.completed_at = value.completedAt;
  if (value.externalSource !== undefined) patch.external_source = value.externalSource;
  if (value.externalRefId !== undefined) patch.external_ref_id = value.externalRefId;
  if (value.externalUrl !== undefined) patch.external_url = value.externalUrl;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return requireServiceData(
    await client.from("tasks").update(patch).eq("user_id", userId).eq("id", taskId).select().maybeSingle(),
    "Task",
  );
}

export async function deleteTask(client: Client, userId: string, taskId: string): Promise<void> {
  requireServiceData(
    await client.from("tasks").delete().eq("user_id", userId).eq("id", taskId).select("id").maybeSingle(),
    "Task",
  );
}
