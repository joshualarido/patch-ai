import { describe, expect, it, vi } from "vitest";

const { redirect } = vi.hoisted(() => ({
  redirect: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect,
}));

import Home from "./page";

describe("protected app index", () => {
  it("redirects to chat", () => {
    Home();

    expect(redirect).toHaveBeenCalledWith("/chat");
  });
});
