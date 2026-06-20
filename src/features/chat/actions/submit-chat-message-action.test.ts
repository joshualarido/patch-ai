import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  requireCurrentUser: vi.fn(),
  createServerSupabaseClient: vi.fn(),
  readAIServerEnv: vi.fn(),
  createAIProvider: vi.fn(),
  submitChatMessage: vi.fn(),
  runHermesAgent: vi.fn(),
  createInternalActionRegistry: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/features/auth/services/require-current-user", () => ({
  requireCurrentUser: mocks.requireCurrentUser,
}));
vi.mock("@/shared/db/supabase/server", () => ({
  createServerSupabaseClient: mocks.createServerSupabaseClient,
}));
vi.mock("@/shared/config/env", () => ({
  readAIServerEnv: mocks.readAIServerEnv,
}));
vi.mock("@/features/ai/providers/provider-factory", () => ({
  createAIProvider: mocks.createAIProvider,
}));
vi.mock("../services/submit-chat-message", () => ({
  submitChatMessage: mocks.submitChatMessage,
}));
vi.mock("@/features/agent/services/hermes-agent", () => ({
  runHermesAgent: mocks.runHermesAgent,
}));
vi.mock("@/features/agent/tools/internal-action-registry", () => ({
  createInternalActionRegistry: mocks.createInternalActionRegistry,
}));

import { submitChatMessageAction } from "./submit-chat-message-action";

describe("submitChatMessageAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireCurrentUser.mockResolvedValue({ id: "user-id" });
    mocks.createServerSupabaseClient.mockResolvedValue({});
    mocks.readAIServerEnv.mockReturnValue({});
    mocks.createAIProvider.mockReturnValue({});
    mocks.createInternalActionRegistry.mockReturnValue({ tools: [], execute: vi.fn() });
    mocks.runHermesAgent.mockResolvedValue({});
  });

  it("revalidates chat when response generation fails after submission", async () => {
    mocks.submitChatMessage.mockRejectedValue(
      new Error("Patch could not generate a response. Please try again."),
    );
    const formData = new FormData();
    formData.set("message", "Keep this message");

    await expect(
      submitChatMessageAction({ error: null }, formData),
    ).resolves.toEqual({
      error: "Patch could not generate a response. Please try again.",
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/chat");
  });

  it("wires the internal action registry into Hermes", async () => {
    mocks.submitChatMessage.mockImplementation(async (_userId, _content, deps) => {
      await deps.runHermes({ userId: "user-id", conversationId: "conversation-id", messageId: "message-id" });
    });
    const formData = new FormData();
    formData.set("message", "Remember that I prefer concise plans");

    await submitChatMessageAction({ error: null }, formData);

    expect(mocks.createInternalActionRegistry).toHaveBeenCalledOnce();
    expect(mocks.runHermesAgent).toHaveBeenCalledWith(
      { userId: "user-id", conversationId: "conversation-id", messageId: "message-id" },
      expect.objectContaining({
        internalActions: expect.objectContaining({ tools: [] }),
        createToolCall: expect.any(Function),
      }),
    );
  });
});
