import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IntegrationsPage } from "./integrations-page";

describe("IntegrationsPage", () => {
  it("shows providers, resources, scopes, and action logs", () => {
    render(<IntegrationsPage state={{ status: "ready", data: [
      { id: "g", userId: "u", provider: "google_calendar", label: "Google Calendar", status: "connected", scopes: ["read"], createdAt: "x", updatedAt: "x", resources: [{ id: "r", resourceType: "calendar", externalId: "e", title: "Primary calendar" }], recentActions: [] },
      { id: "n", userId: "u", provider: "notion", label: "Notion", status: "expired", scopes: [], createdAt: "x", updatedAt: "x", resources: [], recentActions: [{ id: "a", actionType: "read", status: "failed", createdAt: "x", error: "Refresh token expired" }] },
      { id: "m", userId: "u", provider: "mcp", label: "MCP tools", status: "disconnected", scopes: [], createdAt: "x", updatedAt: "x", resources: [], recentActions: [] },
    ] }} />);

    expect(
      screen.getByRole("heading", { name: "Integrations" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Google Calendar")).toBeInTheDocument();
    expect(screen.getByText("Notion")).toBeInTheDocument();
    expect(screen.getByText("MCP tools")).toBeInTheDocument();
    expect(screen.getByText("Primary calendar")).toBeInTheDocument();
    expect(screen.getByText(/Refresh token expired/)).toBeInTheDocument();
  });
});
