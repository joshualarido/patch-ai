import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineCalendarDays,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";

import { createDummyCalendarPayload } from "../data/dummy-calendar-payload";
import {
  buildCalendarAgenda,
  type CalendarAgendaItem,
} from "../services/build-calendar-agenda";
import { normalizeCalendarPayload } from "../services/normalize-calendar-payload";
import type { CalendarTask } from "../types/calendar-item";

type CalendarPageProps = {
  now?: Date;
  payload?: unknown;
};

function formatDay(date: string, today: string, timeZone: string) {
  const value = new Date(`${date}T12:00:00.000Z`);
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(value);

  return date === today ? `Today · ${dateLabel}` : dateLabel;
}

function formatTimeRange(startAt: string, endAt: string, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return `${formatter.format(new Date(startAt))}–${formatter.format(new Date(endAt))}`;
}

function formatShortDate(date: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T12:00:00.000Z`));
}

function TaskRow({
  task,
  timeZone,
  overdue = false,
}: {
  task: CalendarTask;
  timeZone: string;
  overdue?: boolean;
}) {
  return (
    <div
      className={
        overdue
          ? "flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 dark:border-red-950 dark:bg-red-950/35"
          : "flex items-center gap-3 border-b px-1 py-4 last:border-b-0"
      }
    >
      <span
        aria-hidden="true"
        className={
          overdue
            ? "flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
            : "flex size-8 shrink-0 items-center justify-center text-muted-foreground"
        }
      >
        <HiOutlineCheckCircle className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{task.title}</p>
        <p
          className={
            overdue
              ? "mt-0.5 text-xs font-medium text-red-700 dark:text-red-300"
              : "mt-0.5 text-xs text-muted-foreground"
          }
        >
          {overdue ? "Due " : "Task · "}
          {formatShortDate(task.dueDate, timeZone)}
        </p>
      </div>
    </div>
  );
}

function CalendarItemRow({
  item,
  timeZone,
}: {
  item: CalendarAgendaItem;
  timeZone: string;
}) {
  if (item.kind === "task") {
    return <TaskRow task={item} timeZone={timeZone} />;
  }

  const isAllDay = item.timing.type === "allDay";
  const timingLabel =
    item.timing.type === "allDay"
      ? "All day"
      : formatTimeRange(item.timing.startAt, item.timing.endAt, timeZone);
  const content = (
    <div
      className={
        isAllDay
          ? "flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3.5"
          : "flex min-h-16 items-center gap-4 border-b px-1 py-4 last:border-b-0"
      }
      style={
        isAllDay
          ? {
              backgroundColor: `${item.color}14`,
              borderColor: `${item.color}40`,
            }
          : undefined
      }
    >
      <span
        aria-hidden="true"
        className={isAllDay ? "h-8 w-1 rounded-full" : "size-2.5 rounded-full"}
        style={{ backgroundColor: item.color }}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {timingLabel}
        </p>
      </div>
      {item.externalUrl ? (
        <HiOutlineArrowTopRightOnSquare
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
      ) : null}
    </div>
  );

  return item.externalUrl ? (
    <a
      aria-label={`Open ${item.title} in Google Calendar`}
      className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
      href={item.externalUrl}
      rel="noreferrer"
      target="_blank"
    >
      {content}
    </a>
  ) : (
    content
  );
}

export function CalendarPage({
  now = new Date(),
  payload: inputPayload,
}: CalendarPageProps) {
  const normalization = normalizeCalendarPayload(
    inputPayload ?? createDummyCalendarPayload(now),
  );
  const payload = normalization.payload;

  if (!payload) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
        <div className="mx-auto w-full max-w-4xl">
          <CalendarHeader />
          <section className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-12 text-center dark:border-amber-950 dark:bg-amber-950/30">
            <HiOutlineExclamationTriangle
              aria-hidden="true"
              className="mx-auto size-8 text-amber-700 dark:text-amber-300"
            />
            <h2 className="mt-4 text-base font-semibold">
              Calendar data unavailable
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Patch could not read the calendar response. Try again after the
              connection refreshes.
            </p>
          </section>
        </div>
      </div>
    );
  }

  const agenda = buildCalendarAgenda(payload, now);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: payload.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(now)
    .reduce<Record<string, string>>((parts, part) => {
      parts[part.type] = part.value;
      return parts;
    }, {});
  const todayKey = `${today.year}-${today.month}-${today.day}`;
  const hasItems = agenda.overdueTasks.length > 0 || agenda.days.length > 0;

  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto w-full max-w-4xl">
        <CalendarHeader />

        {normalization.rejectedItems.length > 0 ? (
          <p
            className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-950 dark:bg-amber-950/30 dark:text-amber-200"
            role="status"
          >
            {normalization.rejectedItems.length} calendar{" "}
            {normalization.rejectedItems.length === 1 ? "item" : "items"} could
            not be loaded.
          </p>
        ) : null}

        {!hasItems ? (
          <section className="mt-10 rounded-2xl border border-dashed bg-card/50 px-6 py-16 text-center">
            <HiOutlineCalendarDays
              aria-hidden="true"
              className="mx-auto size-8 text-muted-foreground"
            />
            <h2 className="mt-4 text-base font-semibold">Your agenda is clear</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              New calendar events and dated tasks will appear here.
            </p>
          </section>
        ) : (
          <div className="mt-8 space-y-10">
            {agenda.overdueTasks.length > 0 ? (
              <section aria-labelledby="overdue-heading">
                <div className="mb-3 flex items-center gap-2">
                  <HiOutlineExclamationTriangle
                    aria-hidden="true"
                    className="size-4 text-red-600 dark:text-red-400"
                  />
                  <h2
                    className="text-sm font-semibold text-red-700 dark:text-red-300"
                    id="overdue-heading"
                  >
                    Overdue
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {agenda.overdueTasks.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {agenda.overdueTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      overdue
                      task={task}
                      timeZone={payload.timeZone}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {agenda.days.map((day) => (
              <section aria-labelledby={`day-${day.date}`} key={day.date}>
                <div className="mb-3 flex items-baseline justify-between gap-4">
                  <h2
                    className="text-sm font-semibold tracking-tight"
                    id={`day-${day.date}`}
                  >
                    {formatDay(day.date, todayKey, payload.timeZone)}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {day.items.length} {day.items.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="space-y-2">
                  {day.items.map((item) => (
                    <CalendarItemRow
                      item={item}
                      key={`${item.id}-${day.date}`}
                      timeZone={payload.timeZone}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarHeader() {
  return (
    <header className="flex items-start gap-4 border-b pb-7">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300">
        <HiOutlineCalendarDays aria-hidden="true" className="size-6" />
      </span>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Calendar
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Your upcoming events and Google Tasks, organized into a focused daily
          agenda.
        </p>
      </div>
    </header>
  );
}
