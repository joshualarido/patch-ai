import { describe, expect, it, vi } from "vitest";

import { createAIProvider } from "./provider-factory";

describe("AI provider factory", () => {
  it("creates the configured Gemini provider with injected client", async () => {
    const client = {
      models: {
        generateContent: vi.fn().mockResolvedValue({ text: "Hello from Patch" }),
      },
    };
    const provider = createAIProvider(
      {
        AI_PROVIDER: "gemini",
        AI_MODEL: "gemini-3.1-flash-lite",
        GEMINI_API_KEY: "unused-with-injected-client",
      },
      { geminiClient: client },
    );

    await expect(
      provider.generateResponse({
        messages: [{ role: "user", content: "Hello" }],
      }),
    ).resolves.toMatchObject({
      text: "Hello from Patch",
      provider: "gemini",
      model: "gemini-3.1-flash-lite",
    });
  });
});
