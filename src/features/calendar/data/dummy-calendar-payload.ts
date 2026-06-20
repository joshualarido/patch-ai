import type { CalendarPayload } from "../types/calendar-item";
import { getCalendarDateInTimeZone } from "../services/build-calendar-agenda";

function shiftDate(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function createDummyCalendarPayload(
  now = new Date(),
  timeZone = "UTC",
): CalendarPayload {
  const today = getCalendarDateInTimeZone(now, timeZone);
  const tomorrow = shiftDate(today, 1);
  const dayAfterTomorrow = shiftDate(today, 2);

  return {
    timeZone,
    generatedAt: now.toISOString(),
    items: [
      {
        id: "task-expenses",
        sourceId: "google-task-expenses",
        kind: "task",
        title: "Submit expense report",
        dueDate: shiftDate(today, -2),
        status: "needsAction",
      },
      {
        id: "event-focus-day",
        sourceId: "google-event-focus-day",
        kind: "event",
        title: "Quarterly planning",
        color: "#7C3AED",
        timing: {
          type: "allDay",
          startDate: today,
          endDate: dayAfterTomorrow,
        },
      },
      {
        id: "task-review",
        sourceId: "google-task-review",
        kind: "task",
        title: "Review launch checklist",
        dueDate: today,
        status: "needsAction",
      },
      {
        id: "event-design-review",
        sourceId: "google-event-design-review",
        kind: "event",
        title: "Design review",
        color: "#2563EB",
        externalUrl: "https://calendar.google.com/",
        timing: {
          type: "timed",
          startAt: `${today}T09:30:00.000Z`,
          endAt: `${today}T10:15:00.000Z`,
        },
      },
      {
        id: "event-lunch",
        sourceId: "google-event-lunch",
        kind: "event",
        title: "Lunch with Maya",
        color: "#0D9488",
        timing: {
          type: "timed",
          startAt: `${today}T12:30:00.000Z`,
          endAt: `${today}T13:30:00.000Z`,
        },
      },
      {
        id: "task-brief",
        sourceId: "google-task-brief",
        kind: "task",
        title: "Prepare project brief",
        dueDate: tomorrow,
        status: "needsAction",
      },
      {
        id: "event-standup",
        sourceId: "google-event-standup",
        kind: "event",
        title: "Team stand-up",
        color: "#D97706",
        timing: {
          type: "timed",
          startAt: `${tomorrow}T08:30:00.000Z`,
          endAt: `${tomorrow}T09:00:00.000Z`,
        },
      },
    ],
  };
}
