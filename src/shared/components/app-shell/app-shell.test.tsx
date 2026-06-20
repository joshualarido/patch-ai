import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "./app-shell";

let pathname = "/chat";

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
}));

describe("AppShell", () => {
  beforeEach(() => {
    pathname = "/chat";
  });

  it("marks the current route as active", () => {
    render(
      <AppShell user={{ id: "user-1", name: "Joshua", email: null }}>
        <p>Page content</p>
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Chat" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Calendar" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("opens and closes the mobile navigation", async () => {
    const user = userEvent.setup();

    render(
      <AppShell
        user={{ id: "user-1", name: null, email: "joshua@example.com" }}
      >
        <p>Page content</p>
      </AppShell>,
    );

    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );

    expect(screen.getByRole("dialog", { name: "Navigation" })).toBeVisible();

    await user.click(
      within(screen.getByRole("dialog", { name: "Navigation" })).getByRole(
        "link",
        { name: "Calendar" },
      ),
    );

    expect(
      screen.queryByRole("dialog", { name: "Navigation" }),
    ).not.toBeInTheDocument();
  });
});
