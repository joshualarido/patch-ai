import { describe, expect, it } from "vitest";

import { readServerEnv, readSupabasePublicEnv } from "./env";

describe("environment configuration", () => {
  it("defaults authentication to mock mode", () => {
    expect(readServerEnv({}).AUTH_MODE).toBe("mock");
  });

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
