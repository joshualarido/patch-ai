import { describe, expect, it } from "vitest";

import { loadCurrentUser } from "./load-current-user";

describe("loadCurrentUser", () => {
  it("returns null when validated claims are unavailable", async () => {
    await expect(
      loadCurrentUser({
        getClaims: async () => ({ data: null, error: new Error("invalid") }),
        loadProfile: async () => null,
      }),
    ).resolves.toBeNull();
  });

  it("combines validated identity with the public profile", async () => {
    await expect(
      loadCurrentUser({
        getClaims: async () => ({
          data: {
            claims: {
              sub: "user-1",
              email: "joshua@example.com",
            },
          },
          error: null,
        }),
        loadProfile: async () => ({
          email: "joshua@example.com",
          name: "joshualarido",
        }),
      }),
    ).resolves.toEqual({
      id: "user-1",
      email: "joshua@example.com",
      name: "joshualarido",
    });
  });

  it("falls back to the authenticated email when the profile has no name", async () => {
    await expect(
      loadCurrentUser({
        getClaims: async () => ({
          data: {
            claims: {
              sub: "user-1",
              email: "joshua@example.com",
            },
          },
          error: null,
        }),
        loadProfile: async () => ({
          email: "joshua@example.com",
          name: null,
        }),
      }),
    ).resolves.toEqual({
      id: "user-1",
      email: "joshua@example.com",
      name: null,
    });
  });
});
