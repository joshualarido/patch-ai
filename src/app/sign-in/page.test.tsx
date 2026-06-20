import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const { getCurrentUser, redirect } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/features/auth/services/get-current-user", () => ({
  getCurrentUser,
}));
vi.mock("next/navigation", () => ({ redirect }));

import SignInPage from "./page";

describe("SignInPage", () => {
  it("renders the private email and password form when signed out", async () => {
    getCurrentUser.mockResolvedValue(null);

    render(await SignInPage());

    expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.queryByText(/sign up/i)).not.toBeInTheDocument();
  });

  it("redirects authenticated users to chat", async () => {
    getCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "joshua@example.com",
      name: "joshualarido",
    });

    await SignInPage();

    expect(redirect).toHaveBeenCalledWith("/chat");
  });
});
