import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SettingsPage } from "./settings-page";

const setTheme = vi.fn();

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "system", setTheme }),
}));

describe("SettingsPage", () => {
  it("shows fixed identity and changes the local theme", async () => {
    const user = userEvent.setup();
    render(
      <SettingsPage
        user={{
          id: "user-1",
          name: "joshualarido",
          email: "joshua@example.com",
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByText("Patch")).toBeInTheDocument();
    expect(screen.getByText("joshualarido")).toBeInTheDocument();
    expect(screen.getByText("joshua@example.com")).toBeInTheDocument();
    expect(screen.getByText("Asia/Jakarta")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(setTheme).toHaveBeenCalledWith("dark");
  });
});
