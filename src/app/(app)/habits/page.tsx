import { HabitsPage } from "@/features/habits/components/habits-page";
import { buildHabitsPageData } from "@/features/habits/services/build-habits-page-data";
import { listHabitCheckins, listHabits } from "@/features/habits/services/habit-service";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";
import type { HabitRecord } from "@/features/habits/types/habit-record";
import type { PageDataState } from "@/shared/types/page-data-state";

export default async function HabitsRoute() {
  const user = await requireCurrentUser();
  const client = await createServerSupabaseClient();
  let state: PageDataState<HabitRecord[]>;
  try {
    const habits = await listHabits(client, user.id);
    const checkins = (await Promise.all(habits.map((habit) => listHabitCheckins(client, user.id, habit.id)))).flat();
    const data = buildHabitsPageData(habits, checkins);
    state = data.length ? { status: "ready", data } : { status: "empty" };
  } catch {
    state = { status: "error" };
  }
  return <HabitsPage state={state} />;
}
