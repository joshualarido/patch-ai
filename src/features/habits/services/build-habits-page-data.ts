import type { Database } from "@/shared/db/supabase/database.types";
import type { HabitRecord } from "../types/habit-record";

type Habit = Database["public"]["Tables"]["habits"]["Row"];
type Checkin = Database["public"]["Tables"]["habit_checkins"]["Row"];
const day = 86_400_000;

export function buildHabitsPageData(habits: Habit[], checkins: Checkin[], now = new Date()): HabitRecord[] {
  return habits.map((habit) => {
    const recent = checkins.filter((item) => item.habit_id === habit.id).toSorted((a, b) => b.checked_in_at.localeCompare(a.checked_in_at));
    const completedDates = new Set(recent.filter((item) => item.status === "completed").map((item) => item.checked_in_at.slice(0, 10)));
    let streak = 0;
    if (habit.frequency.toLowerCase().includes("daily")) {
      for (let offset = 0; ; offset++) {
        const date = new Date(now.getTime() - offset * day).toISOString().slice(0, 10);
        if (!completedDates.has(date)) break;
        streak++;
      }
    }
    const cutoff = now.getTime() - 7 * day;
    return {
      id: habit.id, userId: habit.user_id, title: habit.title, description: habit.description ?? undefined,
      frequency: habit.frequency, status: habit.status as HabitRecord["status"], currentStreak: streak,
      completedLast7Days: recent.filter((item) => item.status === "completed" && new Date(item.checked_in_at).getTime() >= cutoff).length,
      createdAt: habit.created_at, updatedAt: habit.updated_at,
      metadata: typeof habit.metadata === "object" && !Array.isArray(habit.metadata) && habit.metadata ? habit.metadata : undefined,
      recentCheckIns: recent.slice(0, 7).map((item) => ({ id: item.id, checkedInAt: item.checked_in_at, status: item.status as "completed" | "skipped", note: item.note ?? undefined })),
    };
  });
}
