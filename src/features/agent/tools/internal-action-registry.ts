import { z } from "zod";

import type { AIToolDefinition } from "@/features/ai/types/ai-provider";

type Row = Record<string, unknown>;
type DomainCrud = {
  list(): Promise<Row[]>;
  get(id: string): Promise<Row>;
  create(input: Record<string, unknown>): Promise<Row>;
  update(id: string, input: Record<string, unknown>): Promise<Row>;
  delete(id: string): Promise<void>;
};

export type PendingAction = {
  id: string;
  toolName: string;
  input: Record<string, unknown>;
  summary: string;
};

type Dependencies = {
  tasks: DomainCrud;
  memories: DomainCrud;
  habits: DomainCrud & {
    listCheckins(habitId: string): Promise<Row[]>;
    createCheckin(habitId: string, input: Record<string, unknown>): Promise<Row>;
    deleteCheckin(id: string): Promise<void>;
  };
  automations: DomainCrud;
};

type ExecutionContext = { pendingActions: PendingAction[] };
type ActionResult = Record<string, unknown> & { ok: boolean };
type Action = {
  definition: AIToolDefinition;
  schema: z.ZodType<Record<string, unknown>>;
  destructive?: boolean;
  execute(input: Record<string, unknown>, context: ExecutionContext): Promise<ActionResult>;
  summarize?(input: Record<string, unknown>): Promise<string>;
};

const referenceSchema = z.string().trim().min(1);
const emptySchema = z.object({});
const taskCreateSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1).nullable().optional(),
  status: z.enum(["open", "in_progress", "completed", "cancelled"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueAt: z.iso.datetime().nullable().optional(),
});
const memoryCreateSchema = z.object({
  content: z.string().trim().min(1),
  category: z.enum(["preference", "project", "habit", "personal_context", "instruction", "other"]).optional(),
  confidence: z.number().min(0).max(1).optional(),
});
const habitCreateSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1).nullable().optional(),
  frequency: z.string().trim().min(1),
  status: z.enum(["active", "paused", "archived"]).optional(),
});
const automationCreateSchema = z.object({
  title: z.string().trim().min(1),
  prompt: z.string().trim().min(1),
  schedule: z.string().trim().min(1),
  status: z.enum(["active", "paused", "disabled"]).optional(),
  nextRunAt: z.iso.datetime().nullable().optional(),
  integrationContext: z.array(z.string().trim().min(1)).optional(),
});

const jsonObject = (
  properties: Record<string, unknown> = {},
  required: string[] = [],
): AIToolDefinition["inputSchema"] => ({
  type: "object",
  properties,
  ...(required.length ? { required } : {}),
  additionalProperties: false,
});

const stringProperty = (description: string) => ({ type: "string", description });
const nullableStringProperty = (description: string) => ({ type: ["string", "null"], description });
const enumProperty = (values: string[], description: string) => ({ type: "string", enum: values, description });
const tool = (
  name: string,
  description: string,
  properties: Record<string, unknown> = {},
  required: string[] = [],
): AIToolDefinition => ({
  name,
  description,
  inputSchema: jsonObject(properties, required),
});

function publicRow(row: Row | undefined) {
  if (!row) return null;
  const safe = { ...row };
  delete safe.user_id;
  delete safe.metadata;
  delete safe.external_url;
  return safe;
}

function labelFor(row: Row, labelKey: string) {
  return String(row[labelKey] ?? row.id ?? "record");
}

async function resolve(
  domain: DomainCrud,
  reference: string,
  labelKey: string,
): Promise<{ row?: Row; error?: ActionResult }> {
  const rows = await domain.list();
  const byId = rows.find((row) => row.id === reference);
  if (byId) return { row: byId };
  const normalized = reference.toLocaleLowerCase();
  const matches = rows.filter(
    (row) => labelFor(row, labelKey).toLocaleLowerCase() === normalized,
  );
  if (matches.length === 1) return { row: matches[0] };
  if (matches.length > 1) {
    return {
      error: {
        ok: false,
        code: "ambiguous",
        message: `Multiple records match "${reference}". Ask the user which one they mean.`,
        matches: matches.map((row) => ({
          id: String(row.id),
          label: labelFor(row, labelKey),
        })),
      },
    };
  }
  return {
    error: {
      ok: false,
      code: "not_found",
      message: `No record matches "${reference}".`,
    },
  };
}

function pending(toolName: string, input: Record<string, unknown>, summary: string): ActionResult {
  return {
    ok: false,
    code: "confirmation_required",
    message: `Ask the user to confirm: ${summary}`,
    pendingAction: {
      id: crypto.randomUUID(),
      toolName,
      input,
      summary,
    } satisfies PendingAction,
  };
}

function createActions(deps: Dependencies): Map<string, Action> {
  const actions = new Map<string, Action>();
  const register = (action: Action) => actions.set(action.definition.name, action);

  const registerCrud = (
    singular: string,
    plural: string,
    domain: DomainCrud,
    labelKey: string,
    createSchema: z.ZodType<Record<string, unknown>>,
    updateFields: Record<string, z.ZodTypeAny>,
  ) => {
    const domainProperties: Record<string, Record<string, unknown>> = {
      task: {
        title: stringProperty("Task title"),
        description: nullableStringProperty("Task description"),
        status: enumProperty(["open", "in_progress", "completed", "cancelled"], "Task status"),
        priority: enumProperty(["low", "medium", "high", "urgent"], "Task priority"),
        dueAt: { type: ["string", "null"], format: "date-time", description: "Due date and time" },
      },
      memory: {
        content: stringProperty("Durable memory content"),
        category: enumProperty(["preference", "project", "habit", "personal_context", "instruction", "other"], "Memory category"),
        confidence: { type: "number", minimum: 0, maximum: 1, description: "Confidence from 0 to 1" },
      },
      habit: {
        title: stringProperty("Habit title"),
        description: nullableStringProperty("Habit description"),
        frequency: stringProperty("Human-readable frequency"),
        status: enumProperty(["active", "paused", "archived"], "Habit status"),
      },
      automation: {
        title: stringProperty("Automation title"),
        prompt: stringProperty("Instruction to execute later"),
        schedule: stringProperty("User-requested schedule"),
        status: enumProperty(["active", "paused", "disabled"], "Automation status"),
        nextRunAt: { type: ["string", "null"], format: "date-time", description: "Next run time when known" },
        integrationContext: { type: "array", items: { type: "string" }, description: "Optional integration identifiers" },
      },
    };
    const fields = domainProperties[singular];
    register({
      definition: tool(`list_${plural}`, `List the user's ${plural}.`),
      schema: emptySchema,
      execute: async () => ({ ok: true, data: (await domain.list()).map(publicRow) }),
    });
    register({
      definition: tool(`get_${singular}`, `Get one ${singular} by id or exact name.`, {
        [singular]: stringProperty(`${singular} id or exact name`),
      }, [singular]),
      schema: z.object({ [singular]: referenceSchema }),
      execute: async (input) => {
        const found = await resolve(domain, String(input[singular]), labelKey);
        return found.error ?? { ok: true, data: publicRow(found.row) };
      },
    });
    register({
      definition: tool(
        `create_${singular}`,
        `Create a ${singular}.`,
        fields,
        singular === "habit"
          ? ["title", "frequency"]
          : singular === "automation"
            ? ["title", "prompt", "schedule"]
            : [labelKey === "content" ? "content" : "title"],
      ),
      schema: createSchema,
      execute: async (input) => ({ ok: true, data: publicRow(await domain.create(input)) }),
    });
    register({
      definition: tool(`update_${singular}`, `Update a ${singular} by id or exact name.`, {
        [singular]: stringProperty(`${singular} id or exact name`),
        ...fields,
      }, [singular]),
      schema: z.object({ [singular]: referenceSchema, ...updateFields }).refine(
        (value) => Object.keys(value).some((key) => key !== singular),
        "No changes provided",
      ),
      execute: async (input) => {
        const found = await resolve(domain, String(input[singular]), labelKey);
        if (found.error || !found.row) return found.error!;
        const patch = { ...input };
        delete patch[singular];
        return { ok: true, data: publicRow(await domain.update(String(found.row.id), patch)) };
      },
    });
    register({
      definition: tool(`delete_${singular}`, `Delete a ${singular}. Requires user confirmation.`, {
        [singular]: stringProperty(`${singular} id or exact name`),
      }, [singular]),
      schema: z.object({ [singular]: referenceSchema }),
      destructive: true,
      summarize: async (input) => {
        const found = await resolve(domain, String(input[singular]), labelKey);
        return found.row
          ? `Delete ${singular}: ${labelFor(found.row, labelKey)}`
          : `Delete ${singular}: ${String(input[singular])}`;
      },
      execute: async (input) => {
        const found = await resolve(domain, String(input[singular]), labelKey);
        if (found.error || !found.row) return found.error!;
        await domain.delete(String(found.row.id));
        return { ok: true, data: { id: found.row.id, deleted: true } };
      },
    });
  };

  registerCrud("task", "tasks", deps.tasks, "title", taskCreateSchema, {
    title: z.string().trim().min(1).optional(),
    description: z.string().trim().min(1).nullable().optional(),
    status: z.enum(["open", "in_progress", "completed", "cancelled"]).optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    dueAt: z.iso.datetime().nullable().optional(),
  });
  registerCrud("memory", "memories", deps.memories, "content", memoryCreateSchema, {
    content: z.string().trim().min(1).optional(),
    category: z.enum(["preference", "project", "habit", "personal_context", "instruction", "other"]).optional(),
    confidence: z.number().min(0).max(1).optional(),
  });
  registerCrud("habit", "habits", deps.habits, "title", habitCreateSchema, {
    title: z.string().trim().min(1).optional(),
    description: z.string().trim().min(1).nullable().optional(),
    frequency: z.string().trim().min(1).optional(),
    status: z.enum(["active", "paused", "archived"]).optional(),
  });
  registerCrud("automation", "automations", deps.automations, "title", automationCreateSchema, {
    title: z.string().trim().min(1).optional(),
    prompt: z.string().trim().min(1).optional(),
    schedule: z.string().trim().min(1).optional(),
    status: z.enum(["active", "paused", "disabled"]).optional(),
    nextRunAt: z.iso.datetime().nullable().optional(),
  });

  const registerStatusAction = (
    name: string,
    description: string,
    key: "task" | "habit" | "automation",
    domain: DomainCrud,
    labelKey: string,
    patch: Record<string, unknown>,
  ) => register({
    definition: tool(name, description, {
      [key]: stringProperty(`${key} id or exact name`),
    }, [key]),
    schema: z.object({ [key]: referenceSchema }),
    execute: async (input) => {
      const found = await resolve(domain, String(input[key]), labelKey);
      if (found.error || !found.row) return found.error!;
      return { ok: true, data: publicRow(await domain.update(String(found.row.id), patch)) };
    },
  });

  registerStatusAction("complete_task", "Mark a task completed.", "task", deps.tasks, "title", {
    status: "completed",
    completedAt: new Date().toISOString(),
  });
  registerStatusAction("cancel_task", "Cancel a task.", "task", deps.tasks, "title", {
    status: "cancelled",
  });
  registerStatusAction("pause_habit", "Pause a habit.", "habit", deps.habits, "title", { status: "paused" });
  registerStatusAction("resume_habit", "Resume a habit.", "habit", deps.habits, "title", { status: "active" });
  registerStatusAction("archive_habit", "Archive a habit.", "habit", deps.habits, "title", { status: "archived" });
  registerStatusAction("pause_automation", "Pause an automation.", "automation", deps.automations, "title", { status: "paused" });
  registerStatusAction("resume_automation", "Resume an automation.", "automation", deps.automations, "title", { status: "active" });
  registerStatusAction("disable_automation", "Disable an automation.", "automation", deps.automations, "title", { status: "disabled" });

  register({
    definition: tool("search_memories", "Search stored memories by text.", {
      query: stringProperty("Text to search for"),
    }, ["query"]),
    schema: z.object({ query: referenceSchema }),
    execute: async (input) => {
      const query = String(input.query).toLocaleLowerCase();
      const matches = (await deps.memories.list()).filter((row) =>
        String(row.content ?? "").toLocaleLowerCase().includes(query));
      return { ok: true, data: matches.map(publicRow) };
    },
  });
  register({
    definition: tool("propose_memory", "Propose storing inferred durable context; never persist it before approval.", {
      content: stringProperty("Memory content"),
      category: stringProperty("Memory category"),
    }, ["content"]),
    schema: memoryCreateSchema,
    execute: async (input) => pending(
      "create_memory",
      input,
      `Remember: ${String(input.content)}`,
    ),
  });
  register({
    definition: tool("list_habit_checkins", "List check-ins for a habit.", {
      habit: stringProperty("Habit id or exact name"),
    }, ["habit"]),
    schema: z.object({ habit: referenceSchema }),
    execute: async (input) => {
      const found = await resolve(deps.habits, String(input.habit), "title");
      if (found.error || !found.row) return found.error!;
      return {
        ok: true,
        data: (await deps.habits.listCheckins(String(found.row.id))).map(publicRow),
      };
    },
  });
  register({
    definition: tool("create_habit_checkin", "Record a completed or skipped habit check-in.", {
      habit: stringProperty("Habit id or exact name"),
      status: stringProperty("completed or skipped"),
      note: stringProperty("Optional check-in note"),
    }, ["habit"]),
    schema: z.object({
      habit: referenceSchema,
      status: z.enum(["completed", "skipped"]).optional(),
      checkedInAt: z.iso.datetime().optional(),
      note: z.string().trim().min(1).nullable().optional(),
    }),
    execute: async (input) => {
      const found = await resolve(deps.habits, String(input.habit), "title");
      if (found.error || !found.row) return found.error!;
      const checkin = { ...input };
      delete checkin.habit;
      return {
        ok: true,
        data: publicRow(await deps.habits.createCheckin(String(found.row.id), checkin)),
      };
    },
  });
  register({
    definition: tool("delete_habit_checkin", "Delete a habit check-in. Requires confirmation.", {
      checkinId: stringProperty("Habit check-in id"),
    }, ["checkinId"]),
    schema: z.object({ checkinId: referenceSchema }),
    destructive: true,
    summarize: async (input) => `Delete habit check-in ${String(input.checkinId)}`,
    execute: async (input) => {
      await deps.habits.deleteCheckin(String(input.checkinId));
      return { ok: true, data: { id: input.checkinId, deleted: true } };
    },
  });

  register({
    definition: tool("confirm_action", "Execute an exact pending action after the user clearly confirms it.", {
      pendingActionId: stringProperty("Pending action id supplied in context"),
    }, ["pendingActionId"]),
    schema: z.object({ pendingActionId: referenceSchema }),
    execute: async (input, context) => {
      const action = context.pendingActions.find((item) => item.id === input.pendingActionId);
      if (!action) {
        return { ok: false, code: "not_found", message: "That pending action is no longer available." };
      }
      const target = actions.get(action.toolName);
      if (!target) {
        return { ok: false, code: "unknown_action", message: "The pending action is not supported." };
      }
      const parsed = target.schema.safeParse(action.input);
      if (!parsed.success) {
        return { ok: false, code: "invalid_pending_action", message: "The pending action is invalid." };
      }
      return {
        ...await target.execute(parsed.data, { pendingActions: [] }),
        resolvedActionId: action.id,
      };
    },
  });

  return actions;
}

export function createInternalActionRegistry(deps: Dependencies) {
  const actions = createActions(deps);
  return {
    tools: [...actions.values()].map((action) => action.definition),
    async execute(name: string, rawInput: Record<string, unknown>, context: ExecutionContext): Promise<ActionResult> {
      const action = actions.get(name);
      if (!action) {
        return { ok: false, code: "unknown_action", message: `Unsupported action: ${name}` };
      }
      const parsed = action.schema.safeParse(rawInput);
      if (!parsed.success) {
        return {
          ok: false,
          code: "invalid_input",
          message: "The action input was invalid.",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        };
      }
      if (action.destructive) {
        return pending(
          name,
          parsed.data,
          action.summarize ? await action.summarize(parsed.data) : name,
        );
      }
      return action.execute(parsed.data, context);
    },
  };
}

export type InternalActionRegistry = ReturnType<typeof createInternalActionRegistry>;
