import { z } from "zod";

import type { CalendarPayload } from "../types/calendar-item";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const dateTimeSchema = z.iso.datetime({ offset: true });
const hexColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const itemBaseSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  title: z.string().trim().min(1),
  externalUrl: z.url().optional(),
});

const calendarEventSchema = itemBaseSchema.extend({
  kind: z.literal("event"),
  color: hexColorSchema,
  status: z.enum(["confirmed", "cancelled"]).optional(),
  timing: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("allDay"),
      startDate: dateSchema,
      endDate: dateSchema,
    }),
    z.object({
      type: z.literal("timed"),
      startAt: dateTimeSchema,
      endAt: dateTimeSchema,
    }),
  ]),
});

const calendarTaskSchema = itemBaseSchema.extend({
  kind: z.literal("task"),
  dueDate: dateSchema,
  status: z.enum(["needsAction", "completed"]),
});

const calendarItemSchema = z.discriminatedUnion("kind", [
  calendarEventSchema,
  calendarTaskSchema,
]);

const payloadMetadataSchema = z.object({
  timeZone: z.string().min(1),
  generatedAt: dateTimeSchema,
  items: z.array(z.unknown()),
});

export type CalendarPayloadNormalizationResult = {
  payload: CalendarPayload | null;
  rejectedItems: unknown[];
  payloadError: string | null;
};

export function normalizeCalendarPayload(
  input: unknown,
): CalendarPayloadNormalizationResult {
  const metadataResult = payloadMetadataSchema.safeParse(input);

  if (!metadataResult.success) {
    return {
      payload: null,
      rejectedItems: [],
      payloadError: z.prettifyError(metadataResult.error),
    };
  }

  const items = [];
  const rejectedItems = [];

  for (const item of metadataResult.data.items) {
    const itemResult = calendarItemSchema.safeParse(item);

    if (itemResult.success) {
      items.push(itemResult.data);
    } else {
      rejectedItems.push(item);
    }
  }

  return {
    payload: {
      timeZone: metadataResult.data.timeZone,
      generatedAt: metadataResult.data.generatedAt,
      items,
    },
    rejectedItems,
    payloadError: null,
  };
}
