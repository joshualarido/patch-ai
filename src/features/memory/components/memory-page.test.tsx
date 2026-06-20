import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MemoryPage } from "./memory-page";

describe("MemoryPage", () => {
  it("shows grouped memories and inspectable metadata", () => {
    render(<MemoryPage state={{ status: "ready", data: [{ id: "memory-1", userId: "user-1", content: "Prefers concise daily plans", category: "preference", source: "user", confidence: 1, createdAt: "2026-01-01", updatedAt: "2026-01-01" }] }} />);

    expect(screen.getByRole("heading", { name: "Memory" })).toBeInTheDocument();
    expect(screen.getByText(/Prefers concise daily plans/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    expect(screen.getByText(/Managed through chat/)).toBeInTheDocument();
    expect(screen.getAllByText("Debug metadata").length).toBeGreaterThan(0);
  });
});
