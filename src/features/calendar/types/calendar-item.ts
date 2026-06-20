export type CalendarItemBase = {
  id: string;
  sourceId: string;
  title: string;
  externalUrl?: string;
};

export type CalendarEvent = CalendarItemBase & {
  kind: "event";
  color: string;
  status?: "confirmed" | "cancelled";
  timing:
    | {
        type: "allDay";
        startDate: string;
        endDate: string;
      }
    | {
        type: "timed";
        startAt: string;
        endAt: string;
      };
};

export type CalendarTask = CalendarItemBase & {
  kind: "task";
  dueDate: string;
  status: "needsAction" | "completed";
};

export type CalendarItem = CalendarEvent | CalendarTask;

export type CalendarPayload = {
  timeZone: string;
  generatedAt: string;
  items: CalendarItem[];
};
