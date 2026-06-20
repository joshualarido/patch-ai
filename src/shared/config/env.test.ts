import { describe, expect, it } from "vitest";

import { readAIServerEnv, readSupabasePublicEnv } from "./env";

describe("environment configuration", () => {
  it("requires Supabase public variables only when requested", () => {
    expect(() => readSupabasePublicEnv({})).toThrow(
      /NEXT_PUBLIC_SUPABASE_URL/,
    );
  });

  it("accepts the current Supabase publishable-key variables", () => {
    expect(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
      }),
    ).toEqual({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
    });
  });
});

describe("AI server environment configuration", () => {
  it("uses the recommended Gemini defaults", () => {
    expect(
      readAIServerEnv({
        GEMINI_API_KEY: "gemini-secret",
      }),
    ).toEqual({
      AI_PROVIDER: "gemini",
      AI_MODEL: "gemini-3.1-flash-lite",
      GEMINI_API_KEY: "gemini-secret",
    });
  });

  it("accepts optional generation overrides", () => {
    expect(
      readAIServerEnv({
        AI_PROVIDER: "gemini",
        AI_MODEL: "gemini-custom",
        GEMINI_API_KEY: "gemini-secret",
        AI_TEMPERATURE: "0.4",
        AI_MAX_OUTPUT_TOKENS: "2048",
      }),
    ).toEqual({
      AI_PROVIDER: "gemini",
      AI_MODEL: "gemini-custom",
      GEMINI_API_KEY: "gemini-secret",
      AI_TEMPERATURE: 0.4,
      AI_MAX_OUTPUT_TOKENS: 2048,
    });
  });

  it("requires the Gemini API key", () => {
    expect(() => readAIServerEnv({})).toThrow(/GEMINI_API_KEY/);
  });

  it("rejects invalid generation settings", () => {
    expect(() =>
      readAIServerEnv({
        GEMINI_API_KEY: "gemini-secret",
        AI_TEMPERATURE: "3",
        AI_MAX_OUTPUT_TOKENS: "0",
      }),
    ).toThrow();
  });
});
