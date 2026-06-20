import { describe, expect, it, vi } from "vitest";

import { AIProviderError } from "../../services/ai-provider-error";
import { createGeminiProvider } from "./gemini-provider";

function createClient(response: unknown) {
  return {
    models: {
      generateContent: vi.fn().mockResolvedValue(response),
    },
  };
}

describe("Gemini provider", () => {
  it("translates neutral messages and generation settings", async () => {
    const client = createClient({
      text: "A focused answer.",
      candidates: [{ finishReason: "STOP" }],
      usageMetadata: {
        promptTokenCount: 12,
        candidatesTokenCount: 4,
        totalTokenCount: 16,
      },
    });
    const provider = createGeminiProvider({
      client,
      model: "gemini-3.1-flash-lite",
      temperature: 0.3,
      maxOutputTokens: 1200,
    });

    const result = await provider.generateResponse({
      messages: [
        { role: "system", content: "You are Patch." },
        { role: "user", content: "Plan my afternoon." },
        { role: "assistant", content: "What constraints do you have?" },
        { role: "user", content: "Two hours and low energy." },
      ],
    });

    expect(client.models.generateContent).toHaveBeenCalledWith({
      model: "gemini-3.1-flash-lite",
      contents: [
        {
          role: "user",
          parts: [{ text: "Plan my afternoon." }],
        },
        {
          role: "model",
          parts: [{ text: "What constraints do you have?" }],
        },
        {
          role: "user",
          parts: [{ text: "Two hours and low energy." }],
        },
      ],
      config: {
        systemInstruction: "You are Patch.",
        temperature: 0.3,
        maxOutputTokens: 1200,
      },
    });
    expect(result).toEqual({
      text: "A focused answer.",
      provider: "gemini",
      model: "gemini-3.1-flash-lite",
      finishReason: "STOP",
      usage: {
        inputTokens: 12,
        outputTokens: 4,
        totalTokens: 16,
      },
    });
  });

  it("uses per-request generation overrides", async () => {
    const client = createClient({ text: "Answer" });
    const provider = createGeminiProvider({
      client,
      model: "gemini-3.1-flash-lite",
      temperature: 0.2,
      maxOutputTokens: 100,
    });

    await provider.generateResponse({
      messages: [{ role: "user", content: "Hello" }],
      temperature: 0.8,
      maxOutputTokens: 50,
    });

    expect(client.models.generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        config: {
          temperature: 0.8,
          maxOutputTokens: 50,
        },
      }),
    );
  });

  it("declares tools and returns structured function calls", async () => {
    const client = createClient({
      candidates: [{
        finishReason: "STOP",
        content: {
          parts: [{
            thoughtSignature: "opaque-signature",
            functionCall: {
              id: "call-1",
              name: "create_task",
              args: { title: "Ship Patch" },
            },
          }],
        },
      }],
    });
    const provider = createGeminiProvider({
      client,
      model: "gemini-3.1-flash-lite",
    });

    const result = await provider.generateResponse({
      messages: [{ role: "user", content: "Create a task to ship Patch." }],
      tools: [{
        name: "create_task",
        description: "Create a task.",
        inputSchema: {
          type: "object",
          properties: { title: { type: "string" } },
          required: ["title"],
        },
      }],
    });

    expect(client.models.generateContent).toHaveBeenCalledWith({
      model: "gemini-3.1-flash-lite",
      contents: [{ role: "user", parts: [{ text: "Create a task to ship Patch." }] }],
      config: {
        tools: [{
          functionDeclarations: [{
            name: "create_task",
            description: "Create a task.",
            parametersJsonSchema: {
              type: "object",
              properties: { title: { type: "string" } },
              required: ["title"],
            },
          }],
        }],
      },
    });
    expect(result.toolCalls).toEqual([{
      id: "call-1",
      name: "create_task",
      input: { title: "Ship Patch" },
      providerMetadata: {
        thoughtSignature: "opaque-signature",
      },
    }]);
    expect(result.text).toBe("");
  });

  it("does not read the SDK text accessor for a tool-only response", async () => {
    const response = {
      candidates: [{
        content: {
          parts: [{
            functionCall: {
              id: "call-1",
              name: "create_memory",
              args: {
                content: "I am a CS undergrad graduating in 2028.",
                category: "personal_context",
              },
            },
          }],
        },
      }],
    };
    Object.defineProperty(response, "text", {
      get() {
        throw new Error("SDK text accessor must not be read for tool-only responses");
      },
    });
    const provider = createGeminiProvider({
      client: createClient(response),
      model: "gemini-3.1-flash-lite",
    });

    await expect(provider.generateResponse({
      messages: [{
        role: "user",
        content: "Save this to memory: I am a CS undergrad graduating in 2028.",
      }],
      tools: [{
        name: "create_memory",
        description: "Create memory",
        inputSchema: {
          type: "object",
          properties: { content: { type: "string" } },
          required: ["content"],
        },
      }],
    })).resolves.toMatchObject({
      text: "",
      toolCalls: [{
        name: "create_memory",
        input: {
          content: "I am a CS undergrad graduating in 2028.",
          category: "personal_context",
        },
      }],
    });
  });

  it("continues a conversation with tool call and tool result messages", async () => {
    const client = createClient({ text: "Task created." });
    const provider = createGeminiProvider({
      client,
      model: "gemini-3.1-flash-lite",
    });

    await provider.generateResponse({
      messages: [
        { role: "user", content: "Create a task." },
        {
          role: "assistant",
          content: "",
          toolCalls: [{
            id: "call-1",
            name: "create_task",
            input: { title: "Ship Patch" },
            providerMetadata: {
              thoughtSignature: "opaque-signature",
            },
          }],
        },
        {
          role: "tool",
          toolCallId: "call-1",
          name: "create_task",
          result: { ok: true, task: { id: "task-1", title: "Ship Patch" } },
        },
      ],
    });

    expect(client.models.generateContent).toHaveBeenCalledWith({
      model: "gemini-3.1-flash-lite",
      contents: [
        { role: "user", parts: [{ text: "Create a task." }] },
        {
          role: "model",
          parts: [{
            functionCall: {
              id: "call-1",
              name: "create_task",
              args: { title: "Ship Patch" },
            },
            thoughtSignature: "opaque-signature",
          }],
        },
        {
          role: "user",
          parts: [{
            functionResponse: {
              id: "call-1",
              name: "create_task",
              response: { ok: true, task: { id: "task-1", title: "Ship Patch" } },
            },
          }],
        },
      ],
    });
  });

  it("rejects an empty response", async () => {
    const provider = createGeminiProvider({
      client: createClient({ text: "" }),
      model: "gemini-3.1-flash-lite",
    });

    await expect(
      provider.generateResponse({
        messages: [{ role: "user", content: "Hello" }],
      }),
    ).rejects.toMatchObject({
      code: "invalid_response",
      provider: "gemini",
    });
  });

  it("maps blocked responses to a safety error", async () => {
    const provider = createGeminiProvider({
      client: createClient({
        text: undefined,
        promptFeedback: { blockReason: "SAFETY" },
      }),
      model: "gemini-3.1-flash-lite",
    });

    await expect(
      provider.generateResponse({
        messages: [{ role: "user", content: "Hello" }],
      }),
    ).rejects.toMatchObject({
      code: "safety",
      provider: "gemini",
    });
  });

  it.each([
    [401, "authentication"],
    [403, "authentication"],
    [429, "rate_limit"],
    [500, "upstream"],
  ] as const)("maps status %s to %s", async (status, code) => {
    const client = createClient({});
    client.models.generateContent.mockRejectedValue(
      Object.assign(new Error("upstream failure"), { status }),
    );
    const provider = createGeminiProvider({
      client,
      model: "gemini-3.1-flash-lite",
    });

    const error = await provider
      .generateResponse({
        messages: [{ role: "user", content: "Hello" }],
      })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(AIProviderError);
    expect(error).toMatchObject({ code, provider: "gemini" });
    expect((error as Error).message).not.toContain("upstream failure");
  });
});
