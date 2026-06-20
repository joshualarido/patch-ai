import type {
  CalendarEvent,
  CalendarItem,
  CalendarPayload,
  CalendarTask,
} from "../types/calendar-item";

export type CalendarAgendaItem = CalendarItem & {
  displayDate: string;
};

export type CalendarAgendaDay = {
  date: string;
  items: CalendarAgendaItem[];
};

export type CalendarAgenda = {
  overdueTasks: CalendarTask[];
  days: CalendarAgendaDay[];
};

function getDateInTimeZone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function compareAgendaItems(a: CalendarAgendaItem, b: CalendarAgendaItem) {
  const rank = (item: CalendarAgendaItem) => {
    if (item.kind === "event" && item.timing.type === "allDay") return 0;
    if (item.kind === "task") return 1;
    return 2;
  };
  const rankDifference = rank(a) - rank(b);

  if (rankDifference !== 0) return rankDifference;
  if (
    a.kind === "event" &&
    b.kind === "event" &&
    a.timing.type === "timed" &&
    b.timing.type === "timed"
  ) {
    return a.timing.startAt.localeCompare(b.timing.startAt);
  }

  return a.title.localeCompare(b.title);
}

function addItem(
  days: Map<string, CalendarAgendaItem[]>,
  date: string,
  item: CalendarItem,
) {
  const items = days.get(date) ?? [];
  items.push({ ...item, displayDate: date });
  days.set(date, items);
}

function addAllDayEvent(
  days: Map<string, CalendarAgendaItem[]>,
  event: CalendarEvent,
  today: string,
) {
  let currentDate = event.timing.type === "allDay" ? event.timing.startDate : today;
  const endDate = event.timing.type === "allDay" ? event.timing.endDate : today;

  while (currentDate < endDate) {
    if (currentDate >= today) addItem(days, currentDate, event);
    currentDate = addDays(currentDate, 1);
  }
}

export function buildCalendarAgenda(
  payload: CalendarPayload,
  now = new Date(),
): CalendarAgenda {
  const today = getDateInTimeZone(now, payload.timeZone);
  const days = new Map<string, CalendarAgendaItem[]>();
  const overdueTasks: CalendarTask[] = [];

  for (const item of payload.items) {
    if (item.kind === "task") {
      if (item.status === "completed") continue;
      if (item.dueDate < today) {
        overdueTasks.push(item);
      } else {
        addItem(days, item.dueDate, item);
      }
      continue;
    }

    if (item.status === "cancelled") continue;

    if (item.timing.type === "allDay") {
      if (item.timing.endDate <= today) continue;
      addAllDayEvent(days, item, today);
      continue;
    }

    const endAt = new Date(item.timing.endAt);
    if (endAt <= now) continue;

    const startDate = getDateInTimeZone(
      new Date(item.timing.startAt),
      payload.timeZone,
    );
    addItem(days, startDate < today ? today : startDate, item);
  }

  return {
    overdueTasks: overdueTasks.toSorted((a, b) =>
      a.dueDate.localeCompare(b.dueDate),
    ),
    days: [...days.entries()]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([date, items]) => ({
        date,
        items: items.toSorted(compareAgendaItems),
      })),
  };
}

export function getCalendarDateInTimeZone(date: Date, timeZone: string) {
  return getDateInTimeZone(date, timeZone);
}
