import { describe, expect, it } from "vitest";

import { getCurrentUser } from "./get-current-user";

describe("getCurrentUser", () => {
  it("returns a development user when authentication is mocked", async () => {
    const user = await getCurrentUser({
      authMode: "mock",
      mockUser: {
        id: "00000000-0000-4000-8000-000000000001",
        email: "developer@patch.local",
        name: "Patch Developer",
      },
    });

    expect(user).toEqual({
      id: "00000000-0000-4000-8000-000000000001",
      email: "developer@patch.local",
      name: "Patch Developer",
    });
  });

  it("uses the supplied Supabase user loader in Supabase mode", async () => {
    const user = await getCurrentUser({
      authMode: "supabase",
      loadSupabaseUser: async () => ({
        id: "user-123",
        email: "user@example.com",
        name: "Joshua",
      }),
    });

    expect(user?.id).toBe("user-123");
  });
});
