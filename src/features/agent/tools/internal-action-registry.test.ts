import { describe, expect, it, vi } from "vitest";

import { createInternalActionRegistry } from "./internal-action-registry";

function createDeps() {
  return {
    tasks: {
      list: vi.fn().mockResolvedValue([]),
      get: vi.fn(),
      create: vi.fn().mockResolvedValue({ id: "task-1", title: "Ship Patch", status: "open" }),
      update: vi.fn(),
      delete: vi.fn(),
    },
    memories: {
      list: vi.fn().mockResolvedValue([]),
      get: vi.fn(),
      create: vi.fn().mockResolvedValue({ id: "memory-1", content: "Prefers concise plans", category: "preference" }),
      update: vi.fn(),
      delete: vi.fn(),
    },
    habits: {
      list: vi.fn().mockResolvedValue([]),
      get: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      listCheckins: vi.fn(),
      createCheckin: vi.fn(),
      deleteCheckin: vi.fn(),
    },
    automations: {
      list: vi.fn().mockResolvedValue([]),
      get: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
}

describe("internal action registry", () => {
  it("exposes the supported domain actions as provider-neutral tools", () => {
    const registry = createInternalActionRegistry(createDeps());

    expect(registry.tools.map((tool) => tool.name)).toEqual(expect.arrayContaining([
      "list_tasks", "get_task", "create_task", "update_task", "complete_task", "cancel_task", "delete_task",
      "list_memories", "search_memories", "get_memory", "create_memory", "propose_memory", "update_memory", "delete_memory",
      "list_habits", "get_habit", "create_habit", "update_habit", "pause_habit", "resume_habit", "archive_habit", "delete_habit",
      "list_habit_checkins", "create_habit_checkin", "delete_habit_checkin",
      "list_automations", "get_automation", "create_automation", "update_automation", "pause_automation", "resume_automation", "disable_automation", "delete_automation",
      "confirm_action",
    ]));
    expect(registry.tools.find((item) => item.name === "create_task")?.inputSchema.properties).toMatchObject({
      title: { type: "string" },
      priority: { type: "string" },
      dueAt: { type: ["string", "null"] },
    });
    expect(registry.tools.find((item) => item.name === "update_task")?.inputSchema.properties).toMatchObject({
      task: { type: "string" },
      status: { type: "string" },
    });
  });

  it("validates and executes a safe create action", async () => {
    const deps = createDeps();
    const registry = createInternalActionRegistry(deps);

    const result = await registry.execute("create_task", {
      title: "Ship Patch",
      priority: "high",
    }, { pendingActions: [] });

    expect(deps.tasks.create).toHaveBeenCalledWith({
      title: "Ship Patch",
      priority: "high",
    });
    expect(result).toMatchObject({
      ok: true,
      data: { id: "task-1", title: "Ship Patch", status: "open" },
    });
  });

  it("asks for clarification when a name matches multiple records", async () => {
    const deps = createDeps();
    deps.tasks.list.mockResolvedValue([
      { id: "task-1", title: "Ship Patch", status: "open" },
      { id: "task-2", title: "Ship Patch", status: "in_progress" },
    ]);
    const registry = createInternalActionRegistry(deps);

    const result = await registry.execute("complete_task", {
      task: "Ship Patch",
    }, { pendingActions: [] });

    expect(deps.tasks.update).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      ok: false,
      code: "ambiguous",
      matches: [
        { id: "task-1", label: "Ship Patch" },
        { id: "task-2", label: "Ship Patch" },
      ],
    });
  });

  it("returns a pending action instead of executing a delete", async () => {
    const deps = createDeps();
    deps.memories.list.mockResolvedValue([
      { id: "memory-1", content: "Old preference", category: "preference" },
    ]);
    const registry = createInternalActionRegistry(deps);

    const result = await registry.execute("delete_memory", {
      memory: "memory-1",
    }, { pendingActions: [] });

    expect(deps.memories.delete).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      ok: false,
      code: "confirmation_required",
      pendingAction: {
        toolName: "delete_memory",
        input: { memory: "memory-1" },
      },
    });
  });

  it("executes only the exact stored pending action after confirmation", async () => {
    const deps = createDeps();
    deps.memories.list.mockResolvedValue([
      { id: "memory-1", content: "Old preference", category: "preference" },
    ]);
    const registry = createInternalActionRegistry(deps);
    const pendingAction = {
      id: "pending-1",
      toolName: "delete_memory",
      input: { memory: "memory-1" },
      summary: "Delete memory: Old preference",
    };

    const result = await registry.execute("confirm_action", {
      pendingActionId: "pending-1",
    }, { pendingActions: [pendingAction] });

    expect(deps.memories.delete).toHaveBeenCalledWith("memory-1");
    expect(result).toMatchObject({ ok: true, resolvedActionId: "pending-1" });
  });

  it("proposes inferred memory without persisting it", async () => {
    const deps = createDeps();
    const registry = createInternalActionRegistry(deps);

    const result = await registry.execute("propose_memory", {
      content: "Prefers concise plans",
      category: "preference",
    }, { pendingActions: [] });

    expect(deps.memories.create).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      ok: false,
      code: "confirmation_required",
      pendingAction: { toolName: "create_memory" },
    });
  });
});
