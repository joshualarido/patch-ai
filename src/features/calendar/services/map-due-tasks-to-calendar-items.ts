import type { Database } from "@/shared/db/supabase/database.types";
import type { CalendarTask } from "../types/calendar-item";

type Task = Database["public"]["Tables"]["tasks"]["Row"];
export function mapDueTasksToCalendarItems(tasks: Task[]): CalendarTask[] {
  return tasks.flatMap((task) => {
    if (!task.due_at || task.status === "cancelled") return [];
    return [{
      id: `patch-task-${task.id}`, sourceId: task.id, kind: "task" as const, title: task.title,
      dueDate: task.due_at.slice(0, 10), status: task.status === "completed" ? "completed" as const : "needsAction" as const,
    }];
  });
}
