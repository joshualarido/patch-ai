import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirect, signInWithPassword, signOut } = vi.hoisted(() => ({
  redirect: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/shared/db/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: { signInWithPassword, signOut },
  }),
}));

import { signIn, signOutCurrentUser } from "./auth-actions";

describe("auth actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a generic sign-in error for invalid input", async () => {
    const formData = new FormData();
    formData.set("email", "invalid");
    formData.set("password", "short");

    await expect(signIn({}, formData)).resolves.toEqual({
      error: "Unable to sign in with those credentials.",
    });
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("redirects to chat after successful sign-in", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    const formData = new FormData();
    formData.set("email", "joshua@example.com");
    formData.set("password", "strong-password");

    await signIn({}, formData);

    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "joshua@example.com",
      password: "strong-password",
    });
    expect(redirect).toHaveBeenCalledWith("/chat");
  });

  it("signs out locally and redirects to sign-in", async () => {
    signOut.mockResolvedValue({ error: null });

    await signOutCurrentUser();

    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(redirect).toHaveBeenCalledWith("/sign-in");
  });
});
