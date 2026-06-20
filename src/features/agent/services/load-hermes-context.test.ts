import { describe, expect, it, vi } from "vitest";
import { loadHermesContext } from "./load-hermes-context";

describe("loadHermesContext", () => {
  it("returns bounded eligible context and chronological recent messages", async () => {
    const deps = {
      listMessages: vi.fn().mockResolvedValue(Array.from({ length: 25 }, (_, i) => ({ role: "user", content: `${i}` }))),
      listTasks: vi.fn().mockResolvedValue(Array.from({ length: 25 }, (_, i) => ({ title: `${i}`, status: i === 0 ? "completed" : "open", priority: "medium", due_at: null }))),
      listHabits: vi.fn().mockResolvedValue(Array.from({ length: 12 }, (_, i) => ({ title: `${i}`, status: i === 0 ? "paused" : "active", frequency: "daily" }))),
      listMemories: vi.fn().mockResolvedValue(Array.from({ length: 20 }, (_, i) => ({ content: `${i}`, category: "other", confidence: i === 0 ? 0.2 : 0.9 }))),
    };
    const result = await loadHermesContext("u", "c", deps);
    expect(result.messages).toHaveLength(20);
    expect(result.messages[0].content).toBe("5");
    expect(result.tasks).toHaveLength(20);
    expect(result.habits).toHaveLength(10);
    expect(result.memories).toHaveLength(15);
  });

  it("recovers pending actions from recent assistant message metadata", async () => {
    const pendingAction = {
      id: "pending-1",
      toolName: "delete_task",
      input: { task: "task-1" },
      summary: "Delete task: Ship Patch",
    };
    const deps = {
      listMessages: vi.fn().mockResolvedValue([
        {
          role: "assistant",
          content: "Please confirm.",
          metadata: { pendingActions: [pendingAction] },
        },
      ]),
      listTasks: vi.fn().mockResolvedValue([]),
      listHabits: vi.fn().mockResolvedValue([]),
      listMemories: vi.fn().mockResolvedValue([]),
    };

    const result = await loadHermesContext("u", "c", deps);

    expect(result.pendingActions).toEqual([pendingAction]);
  });

  it("does not recover a pending action after a later message resolves it", async () => {
    const pendingAction = {
      id: "pending-1",
      toolName: "delete_task",
      input: { task: "task-1" },
      summary: "Delete task: Ship Patch",
    };
    const deps = {
      listMessages: vi.fn().mockResolvedValue([
        { role: "assistant", content: "Please confirm.", metadata: { pendingActions: [pendingAction] } },
        { role: "assistant", content: "Deleted.", metadata: { resolvedActionIds: ["pending-1"] } },
      ]),
      listTasks: vi.fn().mockResolvedValue([]),
      listHabits: vi.fn().mockResolvedValue([]),
      listMemories: vi.fn().mockResolvedValue([]),
    };

    const result = await loadHermesContext("u", "c", deps);

    expect(result.pendingActions).toEqual([]);
  });
});
