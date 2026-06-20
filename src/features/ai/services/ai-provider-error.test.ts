import { describe, expect, it } from "vitest";

import { AIProviderError } from "./ai-provider-error";

describe("AIProviderError", () => {
  it("retains a typed code and provider without exposing the cause", () => {
    const cause = new Error("secret upstream detail");
    const error = new AIProviderError(
      "authentication",
      "The AI provider rejected its credentials.",
      "gemini",
      cause,
    );

    expect(error).toMatchObject({
      name: "AIProviderError",
      code: "authentication",
      provider: "gemini",
      message: "The AI provider rejected its credentials.",
      cause,
    });
    expect(error.message).not.toContain("secret upstream detail");
  });
});
