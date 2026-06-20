import { CalendarPage } from "@/features/calendar/components/calendar-page";
import { createDummyCalendarPayload } from "@/features/calendar/data/dummy-calendar-payload";
import { mapDueTasksToCalendarItems } from "@/features/calendar/services/map-due-tasks-to-calendar-items";
import { listTasks } from "@/features/tasks/services/task-service";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";

export default async function CalendarRoute() {
  const user = await requireCurrentUser();
  const client = await createServerSupabaseClient();
  const payload = createDummyCalendarPayload();
  try {
    payload.items.push(...mapDueTasksToCalendarItems(await listTasks(client, user.id)));
  } catch {
    // Calendar foundation remains available when app-owned tasks cannot load.
  }
  return <CalendarPage payload={payload} />;
}
