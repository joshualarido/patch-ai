import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCurrentUser, redirect } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("./get-current-user", () => ({ getCurrentUser }));
vi.mock("next/navigation", () => ({ redirect }));

import { requireCurrentUser } from "./require-current-user";

describe("requireCurrentUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated user", async () => {
    const user = {
      id: "user-1",
      email: "joshua@example.com",
      name: "joshualarido",
    };
    getCurrentUser.mockResolvedValue(user);

    await expect(requireCurrentUser()).resolves.toEqual(user);
  });

  it("redirects unauthenticated requests to sign-in", async () => {
    getCurrentUser.mockResolvedValue(null);

    await requireCurrentUser();

    expect(redirect).toHaveBeenCalledWith("/sign-in");
  });
});
