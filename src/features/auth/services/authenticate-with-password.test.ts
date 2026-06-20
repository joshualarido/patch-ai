import { describe, expect, it, vi } from "vitest";

import { authenticateWithPassword } from "./authenticate-with-password";

describe("authenticateWithPassword", () => {
  it("rejects invalid form input without calling Supabase", async () => {
    const signInWithPassword = vi.fn();

    const result = await authenticateWithPassword(
      { email: "not-an-email", password: "short" },
      signInWithPassword,
    );

    expect(result).toEqual({
      ok: false,
      error: "Unable to sign in with those credentials.",
    });
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("returns a generic error when Supabase rejects credentials", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({
      error: new Error("Invalid login credentials"),
    });

    const result = await authenticateWithPassword(
      { email: "joshua@example.com", password: "strong-password" },
      signInWithPassword,
    );

    expect(result).toEqual({
      ok: false,
      error: "Unable to sign in with those credentials.",
    });
  });

  it("accepts valid credentials", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: null });

    await expect(
      authenticateWithPassword(
        { email: "joshua@example.com", password: "strong-password" },
        signInWithPassword,
      ),
    ).resolves.toEqual({ ok: true });
  });
});
