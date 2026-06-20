import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Json } from "@/shared/db/supabase/database.types";
import { parseServiceInput, requireServiceData, requireServiceSuccess } from "@/shared/services/service-helpers";

type Client = SupabaseClient<Database>;
type HabitRow = Database["public"]["Tables"]["habits"]["Row"];
type CheckinRow = Database["public"]["Tables"]["habit_checkins"]["Row"];
const habitSchema = z.object({
  title: z.string().trim().min(1), description: z.string().trim().min(1).nullable().optional(),
  frequency: z.string().trim().min(1), status: z.enum(["active", "paused", "archived"]).default("active"),
  metadata: z.record(z.string(), z.json()).default({}),
});
const updateHabitSchema = habitSchema.partial().refine((value) => Object.keys(value).length > 0, "No changes provided");
const checkinSchema = z.object({
  checkedInAt: z.iso.datetime().optional(), status: z.enum(["completed", "skipped"]).default("completed"),
  note: z.string().trim().min(1).nullable().optional(),
});
export async function listHabits(client: Client, userId: string): Promise<HabitRow[]> {
  const result = await client.from("habits").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  requireServiceSuccess(result, "Habit"); return result.data ?? [];
}
export async function getHabit(client: Client, userId: string, id: string): Promise<HabitRow> {
  return requireServiceData(await client.from("habits").select("*").eq("user_id", userId).eq("id", id).maybeSingle(), "Habit");
}
function habitWrite(value: z.output<typeof updateHabitSchema>) {
  const patch: Database["public"]["Tables"]["habits"]["Update"] = {};
  if (value.title !== undefined) patch.title = value.title;
  if (value.description !== undefined) patch.description = value.description;
  if (value.frequency !== undefined) patch.frequency = value.frequency;
  if (value.status !== undefined) patch.status = value.status;
  if (value.metadata !== undefined) patch.metadata = value.metadata as Json;
  return patch;
}
export async function createHabit(client: Client, userId: string, input: z.input<typeof habitSchema>): Promise<HabitRow> {
  const value = parseServiceInput(habitSchema, input);
  return requireServiceData(await client.from("habits").insert({ user_id: userId, ...habitWrite(value), title: value.title, frequency: value.frequency }).select().single(), "Habit");
}
export async function updateHabit(client: Client, userId: string, id: string, input: z.input<typeof updateHabitSchema>): Promise<HabitRow> {
  const value = parseServiceInput(updateHabitSchema, input);
  return requireServiceData(await client.from("habits").update(habitWrite(value)).eq("user_id", userId).eq("id", id).select().maybeSingle(), "Habit");
}
export async function deleteHabit(client: Client, userId: string, id: string): Promise<void> {
  requireServiceData(await client.from("habits").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Habit");
}
export async function listHabitCheckins(client: Client, userId: string, habitId: string): Promise<CheckinRow[]> {
  await getHabit(client, userId, habitId);
  const result = await client.from("habit_checkins").select("*").eq("user_id", userId).eq("habit_id", habitId).order("checked_in_at", { ascending: false });
  requireServiceSuccess(result, "Habit check-in"); return result.data ?? [];
}
export async function createHabitCheckin(client: Client, userId: string, habitId: string, input: z.input<typeof checkinSchema>): Promise<CheckinRow> {
  await getHabit(client, userId, habitId);
  const value = parseServiceInput(checkinSchema, input);
  return requireServiceData(await client.from("habit_checkins").insert({ user_id: userId, habit_id: habitId, checked_in_at: value.checkedInAt, status: value.status, note: value.note }).select().single(), "Habit check-in");
}
export async function deleteHabitCheckin(client: Client, userId: string, id: string): Promise<void> {
  requireServiceData(await client.from("habit_checkins").delete().eq("user_id", userId).eq("id", id).select("id").maybeSingle(), "Habit check-in");
}
