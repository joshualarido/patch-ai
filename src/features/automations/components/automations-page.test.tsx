import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AutomationsPage } from "./automations-page";

describe("AutomationsPage", () => {
  it("shows schedules, run health, and failure details", () => {
    render(<AutomationsPage state={{ status: "ready", data: [
      { id: "1", userId: "u", title: "Morning briefing", promptSummary: "Brief me", schedule: "Every weekday at 7:00 AM", status: "active", integrationContext: [], createdAt: "x", updatedAt: "x", latestRun: { id: "r1", status: "success", startedAt: "x", output: "Ready" } },
      { id: "2", userId: "u", title: "Notion project digest", promptSummary: "Digest", schedule: "Weekly", status: "paused", integrationContext: ["notion"], createdAt: "x", updatedAt: "x", latestRun: { id: "r2", status: "failed", startedAt: "x", error: "Notion connection expired" } },
    ] }} />);

    expect(
      screen.getByRole("heading", { name: "Automations" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Morning briefing")).toBeInTheDocument();
    expect(screen.getByText("Every weekday at 7:00 AM")).toBeInTheDocument();
    expect(screen.getByText("Notion project digest")).toBeInTheDocument();
    expect(screen.getAllByText(/Notion connection expired/).length).toBeGreaterThan(0);
  });
});
