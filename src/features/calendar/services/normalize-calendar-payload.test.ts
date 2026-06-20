import { describe, expect, it } from "vitest";

import { normalizeCalendarPayload } from "./normalize-calendar-payload";

describe("normalizeCalendarPayload", () => {
  it("accepts valid events and tasks while dropping malformed items", () => {
    const result = normalizeCalendarPayload({
      timeZone: "UTC",
      generatedAt: "2026-06-19T00:00:00.000Z",
      items: [
        {
          id: "event-1",
          sourceId: "google-event-1",
          kind: "event",
          title: "Planning session",
          color: "#2563EB",
          timing: {
            type: "timed",
            startAt: "2026-06-19T09:00:00.000Z",
            endAt: "2026-06-19T10:00:00.000Z",
          },
        },
        {
          id: "task-1",
          sourceId: "google-task-1",
          kind: "task",
          title: "Send notes",
          dueDate: "2026-06-18",
          status: "needsAction",
        },
        {
          id: "broken-event",
          sourceId: "broken",
          kind: "event",
          title: "",
          color: "blue",
          timing: {
            type: "timed",
            startAt: "not-a-date",
            endAt: "still-not-a-date",
          },
        },
      ],
    });

    expect(result.payload?.items).toHaveLength(2);
    expect(result.rejectedItems).toHaveLength(1);
  });

  it("returns a payload error when metadata is malformed", () => {
    const result = normalizeCalendarPayload({
      generatedAt: "not-a-date",
      items: [],
    });

    expect(result.payload).toBeNull();
    expect(result.payloadError).toBeTruthy();
  });
});
