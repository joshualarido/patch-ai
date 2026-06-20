import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HabitsPage } from "./habits-page";

describe("HabitsPage", () => {
  it("shows active and paused habits with recent check-ins", () => {
    render(<HabitsPage state={{ status: "ready", data: [
      { id: "1", userId: "u", title: "Morning walk", description: "Outside", frequency: "Daily", status: "active", currentStreak: 12, completedLast7Days: 7, createdAt: "x", updatedAt: "x", recentCheckIns: [{ id: "c", checkedInAt: "x", status: "completed", note: "Rainy, but worth it." }] },
      { id: "2", userId: "u", title: "Weekly review", frequency: "Weekly", status: "paused", currentStreak: 0, completedLast7Days: 0, createdAt: "x", updatedAt: "x", recentCheckIns: [] },
    ] }} />);

    expect(screen.getByRole("heading", { name: "Habits" })).toBeInTheDocument();
    expect(screen.getByText("Morning walk")).toBeInTheDocument();
    expect(screen.getByText("Weekly review")).toBeInTheDocument();
    expect(screen.getByText("12 day streak")).toBeInTheDocument();
    expect(screen.getByText("Rainy, but worth it.")).toBeInTheDocument();
  });
});
