import { describe, expect, it } from "vitest";

import type { CalendarPayload } from "../types/calendar-item";
import { buildCalendarAgenda } from "./build-calendar-agenda";

const payload: CalendarPayload = {
  timeZone: "UTC",
  generatedAt: "2026-06-19T08:00:00.000Z",
  items: [
    {
      id: "overdue",
      sourceId: "task-overdue",
      kind: "task",
      title: "File expenses",
      dueDate: "2026-06-18",
      status: "needsAction",
    },
    {
      id: "completed",
      sourceId: "task-completed",
      kind: "task",
      title: "Already done",
      dueDate: "2026-06-18",
      status: "completed",
    },
    {
      id: "today-task",
      sourceId: "task-today",
      kind: "task",
      title: "Review draft",
      dueDate: "2026-06-19",
      status: "needsAction",
    },
    {
      id: "all-day",
      sourceId: "event-all-day",
      kind: "event",
      title: "Product offsite",
      color: "#7C3AED",
      timing: {
        type: "allDay",
        startDate: "2026-06-19",
        endDate: "2026-06-21",
      },
    },
    {
      id: "ongoing",
      sourceId: "event-ongoing",
      kind: "event",
      title: "Focus block",
      color: "#0891B2",
      timing: {
        type: "timed",
        startAt: "2026-06-19T07:30:00.000Z",
        endAt: "2026-06-19T09:30:00.000Z",
      },
    },
    {
      id: "ended",
      sourceId: "event-ended",
      kind: "event",
      title: "Morning sync",
      color: "#2563EB",
      timing: {
        type: "timed",
        startAt: "2026-06-19T06:00:00.000Z",
        endAt: "2026-06-19T07:00:00.000Z",
      },
    },
    {
      id: "cancelled",
      sourceId: "event-cancelled",
      kind: "event",
      title: "Cancelled call",
      color: "#DC2626",
      status: "cancelled",
      timing: {
        type: "timed",
        startAt: "2026-06-19T11:00:00.000Z",
        endAt: "2026-06-19T12:00:00.000Z",
      },
    },
  ],
};

describe("buildCalendarAgenda", () => {
  it("separates overdue tasks and filters completed or inactive items", () => {
    const agenda = buildCalendarAgenda(
      payload,
      new Date("2026-06-19T08:00:00.000Z"),
    );

    expect(agenda.overdueTasks.map((item) => item.id)).toEqual(["overdue"]);
    expect(
      agenda.days.flatMap((day) => day.items.map((item) => item.id)),
    ).not.toContain("completed");
    expect(
      agenda.days.flatMap((day) => day.items.map((item) => item.id)),
    ).not.toContain("ended");
    expect(
      agenda.days.flatMap((day) => day.items.map((item) => item.id)),
    ).not.toContain("cancelled");
  });

  it("orders each day as all-day events, tasks, then timed events", () => {
    const agenda = buildCalendarAgenda(
      payload,
      new Date("2026-06-19T08:00:00.000Z"),
    );

    expect(agenda.days[0]?.items.map((item) => item.id)).toEqual([
      "all-day",
      "today-task",
      "ongoing",
    ]);
  });

  it("expands multi-day all-day events across each included date", () => {
    const agenda = buildCalendarAgenda(
      payload,
      new Date("2026-06-19T08:00:00.000Z"),
    );

    expect(agenda.days.map((day) => day.date)).toEqual([
      "2026-06-19",
      "2026-06-20",
    ]);
    expect(agenda.days[1]?.items.map((item) => item.id)).toEqual(["all-day"]);
  });
});
