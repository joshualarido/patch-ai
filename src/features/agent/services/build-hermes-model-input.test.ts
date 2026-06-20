import { describe, expect, it } from "vitest";
import { buildHermesModelInput } from "./build-hermes-model-input";

describe("buildHermesModelInput", () => {
  it("combines Patch instructions, bounded context, and conversation roles", () => {
    const result = buildHermesModelInput({
      messages: [
        { role: "user", content: "Help me plan." },
        { role: "assistant", content: "Sure." },
      ],
      tasks: [{ title: "Ship PATCH", status: "open", priority: "high", due_at: null }],
      habits: [{ title: "Walk", frequency: "daily" }],
      memories: [{ content: "Prefers short plans", category: "preference", confidence: 0.9 }],
      pendingActions: [],
    });
    const systemMessage = result.messages[0];
    expect(systemMessage).toMatchObject({ role: "system" });
    expect("content" in systemMessage).toBe(true);
    if (!("content" in systemMessage)) throw new Error("Expected a system text message");
    expect(systemMessage.content).toContain("personal operating assistant");
    expect(systemMessage.content).toContain("Ship PATCH");
    expect(systemMessage.content).toContain("explicitly asks you to remember");
    expect(systemMessage.content).toContain("propose_memory");
    expect(systemMessage.content).not.toContain("Phase 15 is");
    expect(result.messages.slice(1)).toEqual([
      { role: "user", content: "Help me plan." },
      { role: "assistant", content: "Sure." },
    ]);
  });
});
