import { describe, expect, it, vi } from "vitest";
import { submitChatMessage } from "./submit-chat-message";

describe("submitChatMessage", () => {
  it("creates a first conversation, stores the user message, then runs Hermes", async () => {
    const deps = {
      listConversations: vi.fn().mockResolvedValue([]),
      createConversation: vi.fn().mockResolvedValue({ id: "c" }),
      createMessage: vi.fn().mockResolvedValue({ id: "m" }),
      runHermes: vi.fn().mockResolvedValue({}),
    };
    await submitChatMessage("u", "Plan my day", deps);
    expect(deps.createConversation).toHaveBeenCalledWith("u", { title: "Plan my day" });
    expect(deps.createMessage).toHaveBeenCalledWith("u", "c", { role: "user", content: "Plan my day" });
    expect(deps.runHermes).toHaveBeenCalledWith({ userId: "u", conversationId: "c", messageId: "m" });
  });
});
