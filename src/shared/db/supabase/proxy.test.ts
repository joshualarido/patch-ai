import { describe, expect, it, vi } from "vitest";

const { createServerClient, getClaims } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  getClaims: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({ createServerClient }));
vi.mock("@/shared/config/env", () => ({
  readSupabasePublicEnv: () => ({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
  }),
}));

import { NextRequest } from "next/server";
import { updateSession } from "./proxy";

describe("updateSession", () => {
  it("validates claims and propagates refreshed cookies", async () => {
    createServerClient.mockImplementation(
      (_url: string, _key: string, options: {
        cookies: {
          setAll: (
            cookies: {
              name: string;
              value: string;
              options: { path: string };
            }[],
          ) => void;
        };
      }) => ({
        auth: {
          getClaims: async () => {
            options.cookies.setAll([
              {
                name: "sb-session",
                value: "refreshed",
                options: { path: "/" },
              },
            ]);
            return getClaims();
          },
        },
      }),
    );
    getClaims.mockResolvedValue({ data: null, error: null });

    const response = await updateSession(
      new NextRequest("https://patch.local/chat"),
    );

    expect(getClaims).toHaveBeenCalledOnce();
    expect(response.cookies.get("sb-session")?.value).toBe("refreshed");
  });
});
