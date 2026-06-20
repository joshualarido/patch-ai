import { describe, expect, it, vi } from "vitest";
import { runHermesAgent } from "./hermes-agent";

describe("runHermesAgent", () => {
  const internalActions = {
    tools: [{ name: "create_task", description: "Create a task", inputSchema: { type: "object" as const } }],
    execute: vi.fn(),
  };

  it("generates, persists, and logs a successful response", async () => {
    const deps = {
      createRun: vi.fn().mockResolvedValue({ id: "run-1" }),
      updateRun: vi.fn().mockResolvedValue({}),
      loadContext: vi.fn().mockResolvedValue({ messages: [{ role: "user", content: "Hi" }], tasks: [], habits: [], memories: [] }),
      createMessage: vi.fn().mockResolvedValue({ id: "assistant-1", content: "Hello" }),
      createToolCall: vi.fn(),
      internalActions,
      provider: { generateResponse: vi.fn().mockResolvedValue({ text: "Hello", provider: "gemini", model: "gemini-3.1-flash-lite", usage: { totalTokens: 12 } }) },
    };
    const result = await runHermesAgent({ userId: "u", conversationId: "c", messageId: "m" }, deps);
    expect(result.content).toBe("Hello");
    expect(deps.createMessage).toHaveBeenCalledWith("u", "c", expect.objectContaining({ role: "assistant", content: "Hello" }));
    expect(deps.updateRun).toHaveBeenCalledWith("u", "run-1", expect.objectContaining({ status: "success" }));
  });

  it("logs failure without creating an assistant message", async () => {
    const deps = {
      createRun: vi.fn().mockResolvedValue({ id: "run-1" }),
      updateRun: vi.fn().mockResolvedValue({}),
      loadContext: vi.fn().mockResolvedValue({ messages: [], tasks: [], habits: [], memories: [] }),
      createMessage: vi.fn(),
      createToolCall: vi.fn(),
      internalActions,
      provider: { generateResponse: vi.fn().mockRejectedValue(new Error("boom")) },
    };
    await expect(runHermesAgent({ userId: "u", conversationId: "c", messageId: "m" }, deps)).rejects.toThrow("Patch could not generate a response");
    expect(deps.createMessage).not.toHaveBeenCalled();
    expect(deps.updateRun).toHaveBeenCalledWith("u", "run-1", expect.objectContaining({ status: "failed" }));
  });

  it("executes and logs tool calls before generating the final response", async () => {
    const execute = vi.fn().mockResolvedValue({
      ok: true,
      data: { id: "task-1", title: "Ship Patch" },
    });
    const provider = {
      generateResponse: vi.fn()
        .mockResolvedValueOnce({
          text: "",
          toolCalls: [{
            id: "call-1",
            name: "create_task",
            input: { title: "Ship Patch" },
          }],
          provider: "gemini",
          model: "gemini-3.1-flash-lite",
        })
        .mockResolvedValueOnce({
          text: "I created “Ship Patch”.",
          provider: "gemini",
          model: "gemini-3.1-flash-lite",
        }),
    };
    const deps = {
      createRun: vi.fn().mockResolvedValue({ id: "run-1" }),
      updateRun: vi.fn().mockResolvedValue({}),
      loadContext: vi.fn().mockResolvedValue({
        messages: [{ role: "user", content: "Create a task to ship Patch" }],
        tasks: [],
        habits: [],
        memories: [],
        pendingActions: [],
      }),
      createMessage: vi.fn().mockResolvedValue({ id: "assistant-1", content: "I created “Ship Patch”." }),
      createToolCall: vi.fn().mockResolvedValue({}),
      internalActions: { tools: internalActions.tools, execute },
      provider,
    };

    await runHermesAgent({ userId: "u", conversationId: "c", messageId: "m" }, deps);

    expect(execute).toHaveBeenCalledWith(
      "create_task",
      { title: "Ship Patch" },
      { pendingActions: [] },
    );
    expect(deps.createToolCall).toHaveBeenCalledWith(
      "u",
      "run-1",
      expect.objectContaining({
        toolName: "create_task",
        status: "success",
      }),
    );
    expect(provider.generateResponse).toHaveBeenCalledTimes(2);
    expect(provider.generateResponse.mock.calls[1][0].messages.at(-1)).toEqual({
      role: "tool",
      toolCallId: "call-1",
      name: "create_task",
      result: {
        ok: true,
        data: { id: "task-1", title: "Ship Patch" },
      },
    });
  });

  it("persists pending destructive actions in assistant message metadata", async () => {
    const pendingAction = {
      id: "pending-1",
      toolName: "delete_task",
      input: { task: "task-1" },
      summary: "Delete task: Ship Patch",
    };
    const deps = {
      createRun: vi.fn().mockResolvedValue({ id: "run-1" }),
      updateRun: vi.fn().mockResolvedValue({}),
      loadContext: vi.fn().mockResolvedValue({
        messages: [{ role: "user", content: "Delete Ship Patch" }],
        tasks: [],
        habits: [],
        memories: [],
        pendingActions: [],
      }),
      createMessage: vi.fn().mockResolvedValue({ id: "assistant-1", content: "Please confirm." }),
      createToolCall: vi.fn().mockResolvedValue({}),
      internalActions: {
        tools: internalActions.tools,
        execute: vi.fn().mockResolvedValue({
          ok: false,
          code: "confirmation_required",
          pendingAction,
        }),
      },
      provider: {
        generateResponse: vi.fn()
          .mockResolvedValueOnce({
            text: "",
            toolCalls: [{ id: "call-1", name: "delete_task", input: { task: "task-1" } }],
            provider: "gemini",
            model: "gemini-3.1-flash-lite",
          })
          .mockResolvedValueOnce({
            text: "Please confirm that you want me to delete “Ship Patch”.",
            provider: "gemini",
            model: "gemini-3.1-flash-lite",
          }),
      },
    };

    await runHermesAgent({ userId: "u", conversationId: "c", messageId: "m" }, deps);

    expect(deps.createMessage).toHaveBeenCalledWith("u", "c", expect.objectContaining({
      metadata: expect.objectContaining({ pendingActions: [pendingAction] }),
    }));
  });

  it("stops an endless tool loop", async () => {
    const deps = {
      createRun: vi.fn().mockResolvedValue({ id: "run-1" }),
      updateRun: vi.fn().mockResolvedValue({}),
      loadContext: vi.fn().mockResolvedValue({ messages: [], tasks: [], habits: [], memories: [], pendingActions: [] }),
      createMessage: vi.fn(),
      createToolCall: vi.fn().mockResolvedValue({}),
      internalActions: {
        tools: internalActions.tools,
        execute: vi.fn().mockResolvedValue({ ok: true }),
      },
      provider: {
        generateResponse: vi.fn().mockResolvedValue({
          text: "",
          toolCalls: [{ id: "call-1", name: "create_task", input: { title: "Loop" } }],
          provider: "gemini",
          model: "gemini-3.1-flash-lite",
        }),
      },
    };

    await expect(
      runHermesAgent({ userId: "u", conversationId: "c", messageId: "m" }, deps),
    ).rejects.toThrow("Patch could not generate a response");
    expect(deps.provider.generateResponse).toHaveBeenCalledTimes(5);
    expect(deps.createMessage).not.toHaveBeenCalled();
  });
});
