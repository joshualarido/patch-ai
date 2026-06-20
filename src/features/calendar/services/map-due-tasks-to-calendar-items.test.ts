import { describe, expect, it } from "vitest";
import { mapDueTasksToCalendarItems } from "./map-due-tasks-to-calendar-items";

describe("mapDueTasksToCalendarItems", () => {
  it("maps only dated, actionable tasks", () => {
    const rows = [
      { id: "1", user_id: "u", title: "Due", description: null, status: "open", priority: "medium", due_at: "2026-06-19T12:00:00Z", completed_at: null, external_source: null, external_ref_id: null, external_url: null, created_at: "x", updated_at: "x", metadata: {} },
      { id: "2", user_id: "u", title: "No date", description: null, status: "open", priority: "medium", due_at: null, completed_at: null, external_source: null, external_ref_id: null, external_url: null, created_at: "x", updated_at: "x", metadata: {} },
      { id: "3", user_id: "u", title: "Cancelled", description: null, status: "cancelled", priority: "medium", due_at: "2026-06-19T12:00:00Z", completed_at: null, external_source: null, external_ref_id: null, external_url: null, created_at: "x", updated_at: "x", metadata: {} },
    ];
    expect(mapDueTasksToCalendarItems(rows)).toEqual([{ id: "patch-task-1", sourceId: "1", kind: "task", title: "Due", dueDate: "2026-06-19", status: "needsAction" }]);
  });
});
